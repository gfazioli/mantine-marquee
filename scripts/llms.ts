/**
 * Writes the documentation page as Markdown for coding agents, in two files served by the docs
 * site: `docs/public/llms.txt`, the whole page in one file, and `docs/public/llms.json`, the same
 * content split into sections, props and Styles API, which the hub (mantine-extensions) collects
 * for its own `/llms.txt` and MCP server.
 *
 * Everything comes from what the page already shows (`docs.mdx`, `migrations.mdx`, the demos,
 * `docgen.json`, `styles-api/`), so there is nothing to write twice. Runs with `docs:build`, after
 * `docgen`; by hand it is `yarn docgen && yarn llms`.
 *
 * The file is the same in every component repository: fix it in mantine-base-component and copy it.
 */
import { buildSync } from 'esbuild';
import fs from 'fs-extra';
import signale from 'signale';
import path from 'node:path';

const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'docs');
const PACKAGE = fs.readJsonSync(path.join(ROOT, 'package/package.json'));

/** A node of the MDX syntax tree, as far as this script reads it. */
interface MdxNode {
  type: string;
  name?: string | null;
  value?: string;
  url?: string;
  depth?: number;
  children?: MdxNode[];
  attributes?: { type: string; name: string; value?: string | null | { value: string } }[];
  position: { start: { offset: number }; end: { offset: number } };
}

interface Section {
  /** The heading's anchor on the docs page, empty for the text before the first heading */
  id: string;
  title: string;
  depth: number;
  body: string;
}

interface DemoCodeFile {
  code: string;
  language?: string;
  fileName?: string;
}

const warnings: string[] = [];

/* ------------------------------------------------------------------ */
/*  Small Markdown helpers                                              */
/* ------------------------------------------------------------------ */

function fence(code: string, language: string, fileName?: string) {
  const ticks = '`'.repeat(
    Math.max(3, ...(code.match(/`{3,}/g) || []).map((run) => run.length + 1))
  );
  const title = fileName ? `\`${fileName}\`:\n\n` : '';
  return `${title}${ticks}${language}\n${code.trim()}\n${ticks}`;
}

/** Text for one cell of a table: on one line, with the column separator escaped. */
const cell = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(?<!\\)\|/g, '\\|') || '-';

function table(head: string[], rows: string[][]) {
  const line = (cells: string[]) => `| ${cells.map(cell).join(' | ')} |`;
  return [line(head), `|${head.map(() => ' --- ').join('|')}|`, ...rows.map(line)].join('\n');
}

const ENTITIES: Record<string, string> = {
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&amp;': '&',
};

/** The descriptions of docgen.json are HTML: `<code>`, links and entities. */
const fromHtml = (html: string) =>
  html
    .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
    .replace(/<\/?(strong|b|em|i|br|p|ul|ol|li|kbd)\s*\/?>/g, ' ')
    .replace(/&(lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity]);

const code = (text: string) => `\`${text}\``;

/** The anchors of remark-slug, which the docs page uses. */
function slugger() {
  const seen = new Map<string, number>();
  return (title: string) => {
    const slug = title
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
      .replace(/ /g, '-');
    const times = seen.get(slug) ?? 0;
    seen.set(slug, times + 1);
    return times ? `${slug}-${times}` : slug;
  };
}

/* ------------------------------------------------------------------ */
/*  Props and Styles API                                                */
/* ------------------------------------------------------------------ */

interface Prop {
  name: string;
  type: string;
  default: string | null;
  required: boolean;
  description: string;
}

function readProps(docgen: Record<string, any>) {
  return Object.fromEntries(
    Object.entries(docgen).map(([component, { props }]) => [
      component,
      Object.values<any>(props).map((prop): Prop => ({
        name: prop.name,
        type: prop.type.name,
        default: prop.defaultValue?.value ?? prop.defaultValue ?? null,
        required: prop.required,
        description: fromHtml(prop.description || '')
          .replace(/\s+/g, ' ')
          .trim(),
      })),
    ])
  );
}

const propsTable = (props: Prop[]) =>
  table(
    ['Prop', 'Type', 'Default', 'Description'],
    props.map((prop) => [
      code(prop.name),
      code(prop.type),
      prop.required ? 'required' : prop.default === null ? '-' : code(String(prop.default)),
      prop.description,
    ])
  );

function stylesApiTables(component: string, data: any) {
  const parts: string[] = [];
  const selectors = Object.entries<string>(data.selectors || {});
  const vars = Object.entries<Record<string, string>>(data.vars || {}).flatMap(([selector, own]) =>
    Object.entries(own || {}).map(([name, text]) => [selector, code(name), text])
  );
  const modifiers = (data.modifiers || []) as any[];

  if (selectors.length) {
    parts.push(
      `**${component} selectors**`,
      table(
        ['Selector', 'Static selector', 'Description'],
        selectors.map(([name, text]) => [name, code(`.mantine-${component}-${name}`), text])
      )
    );
  }
  if (vars.length) {
    parts.push(
      `**${component} CSS variables**`,
      table(['Selector', 'Variable', 'Description'], vars)
    );
  }
  if (modifiers.length) {
    parts.push(
      `**${component} data attributes**`,
      table(
        ['Selector', 'Attribute', 'Condition', 'Value'],
        modifiers.map((m) => [
          [m.selector].flat().join(', '),
          code(m.modifier),
          m.condition || '',
          m.value || '',
        ])
      )
    );
  }
  return parts.join('\n\n');
}

/* ------------------------------------------------------------------ */
/*  Demos                                                               */
/* ------------------------------------------------------------------ */

// The page shows a configurator's code with its starting values in place of `{{props}}`: the same
// function writes it here.
const { getCodeArray } = require(
  path.join(path.dirname(require.resolve('@mantinex/demo')), 'ConfiguratorDemo/get-code-array.cjs')
);

function demoCode(name: string, demo: any) {
  if (!demo?.code) {
    warnings.push(`demos.${name} has no code`);
    return '';
  }

  const controls = (demo.controls || []) as any[];
  const files: DemoCodeFile[] = controls.length
    ? getCodeArray({
        code: demo.code,
        controls,
        state: Object.fromEntries(controls.map((control) => [control.prop, control.initialValue])),
      })
    : typeof demo.code === 'string'
      ? [{ code: demo.code }]
      : [demo.code].flat();

  return files
    .map((file) =>
      fence(
        // Left over in the Styles API demos only: the page fills it in while a selector is hovered.
        file.code.replaceAll('{{props}}', ''),
        file.language || 'tsx',
        files.length > 1 ? file.fileName : undefined
      )
    )
    .join('\n\n');
}

/* ------------------------------------------------------------------ */
/*  The MDX pages                                                       */
/* ------------------------------------------------------------------ */

/**
 * Runs a page's own imports and exports, so that `data={demos.usage}` can be evaluated. Imports the
 * page only renders are never used here, so esbuild leaves them out.
 */
function evaluatePage(statements: string): Record<string, any> {
  const outfile = path.join(DOCS, 'node_modules/.cache/llms/page.cjs');
  buildSync({
    stdin: { contents: statements, loader: 'tsx', resolveDir: DOCS },
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    packages: 'external',
    // The package from its source: the demos import it, and no build is needed to read their code.
    alias: { [PACKAGE.name]: path.join(ROOT, 'package/src') },
    loader: {
      '.css': 'empty',
      '.svg': 'empty',
      '.png': 'empty',
      '.jpeg': 'empty',
      '.jpg': 'empty',
    },
    logLevel: 'error',
  });
  delete require.cache[outfile];
  return require(outfile);
}

class PageRenderer {
  constructor(
    private source: string,
    private scope: Record<string, any>,
    private homepage: string
  ) {}

  private evaluate(expression: string) {
    const names = Object.keys(this.scope).filter((name) => /^[A-Za-z_$][\w$]*$/.test(name));
    // eslint-disable-next-line no-new-func
    return new Function(...names, `return (${expression}\n);`)(
      ...names.map((name) => this.scope[name])
    );
  }

  private attribute(node: MdxNode, name: string): any {
    const attribute = node.attributes?.find((item) => item.name === name);
    const value = attribute?.value;
    if (!attribute || value === undefined) return undefined;
    if (value === null) return true;
    return typeof value === 'string' ? value : this.evaluate(value.value);
  }

  private children = (node: MdxNode) =>
    (node.children || []).map((child) => this.render(child)).join('');

  private blocks = (node: MdxNode) =>
    (node.children || [])
      .map((child) => this.render(child).trim())
      .filter(Boolean)
      .join('\n\n');

  /** The source of a node as it is written, with links made absolute and JSX replaced. */
  private splice(node: MdxNode): string {
    let text = '';
    let from = node.position.start.offset;

    const visit = (current: MdxNode) => {
      const special = current !== node && current.type.startsWith('mdx');
      if (!special) {
        current.children?.forEach(visit);
        if ((current.type === 'link' || current.type === 'definition') && current.url) {
          const end = current.position.end.offset;
          const at = this.source.lastIndexOf(current.url, end);
          if (at >= from && !/^[a-z]+:/i.test(current.url)) {
            text += this.source.slice(from, at) + new URL(current.url, this.homepage).href;
            from = at + current.url.length;
          }
        }
        return;
      }

      const { start, end } = current.position;
      const lineStart = this.source.lastIndexOf('\n', start.offset - 1) + 1;
      const before = this.source.slice(lineStart, start.offset);
      // Inside a list or a quote, every line of what replaces the JSX keeps the block's prefix.
      const prefix = /^[\s>]*$/.test(before) ? before : ' '.repeat(before.search(/\S|$/));
      text +=
        this.source.slice(from, start.offset) +
        this.render(current).trim().replace(/\n/g, `\n${prefix}`);
      from = end.offset;
    };
    visit(node);

    return text + this.source.slice(from, node.position.end.offset);
  }

  private table(node: MdxNode) {
    const rows: { head: boolean; cells: string[] }[] = [];
    const visit = (current: MdxNode, head: boolean) => {
      if (current.name === 'Table.Tr') {
        const cells: string[] = [];
        const collect = (item: MdxNode) => {
          if (item.name === 'Table.Td' || item.name === 'Table.Th') {
            cells.push(this.children(item));
          } else {
            item.children?.forEach(collect);
          }
        };
        current.children?.forEach(collect);
        rows.push({ head, cells });
      } else {
        current.children?.forEach((child) => visit(child, head || current.name === 'Table.Thead'));
      }
    };
    visit(node, false);

    const head = rows.find((row) => row.head)?.cells;
    if (!head) {
      warnings.push('a <Table> has no head');
      return '';
    }
    return table(
      head,
      rows.filter((row) => !row.head).map((row) => row.cells)
    );
  }

  private jsx(node: MdxNode): string {
    switch (node.name) {
      case 'InstallScript':
        return fence(
          `npm install ${this.attribute(node, 'dev') ? '--save-dev ' : ''}${this.attribute(node, 'packages')}`,
          'bash'
        );
      case 'Demo': {
        const expression = node.attributes?.find((item) => item.name === 'data')?.value;
        const name = typeof expression === 'object' ? expression?.value : String(expression);
        return demoCode(String(name).replace(/^demos\./, ''), this.attribute(node, 'data'));
      }
      case 'Tutorial':
        return `[${this.attribute(node, 'title')}](https://www.youtube.com/watch?v=${this.attribute(node, 'id')}): ${this.attribute(node, 'summary')}`;
      case 'PropsTable': {
        const component = this.attribute(node, 'component');
        return propsTable(readProps(this.attribute(node, 'data'))[component]);
      }
      case 'Table':
        return this.table(node);
      // The comparison tables' own marks, defined at the top of each page.
      case 'Yes':
        return 'Yes';
      case 'No':
        return 'No';
      case 'Cap': {
        const note = this.attribute(node, 'note');
        return `**${this.attribute(node, 'title')}**${note ? `: ${note}` : ''}`;
      }
      case 'Code':
        return code(this.children(node));
      default: {
        const inner = node.type === 'mdxJsxTextElement' ? this.children(node) : this.blocks(node);
        if (!inner) warnings.push(`<${node.name}> has nothing to show as text`);
        return inner;
      }
    }
  }

  render(node: MdxNode): string {
    switch (node.type) {
      case 'mdxjsEsm':
        return '';
      // On its own only inside JSX (a table's cell), where entities such as `&#123;` stand for braces.
      case 'text':
        return node.value!;
      case 'mdxJsxFlowElement':
      case 'mdxJsxTextElement':
        return this.jsx(node);
      case 'mdxFlowExpression':
      case 'mdxTextExpression': {
        const isComment = /^\s*(\/\*[\s\S]*\*\/\s*)?$/.test(node.value || '');
        const value = isComment ? '' : this.evaluate(node.value!);
        return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
      }
      default:
        return this.splice(node);
    }
  }

  sections(tree: MdxNode): Section[] {
    const slug = slugger();
    const sections: Section[] = [{ id: '', title: '', depth: 0, body: '' }];
    for (const node of tree.children || []) {
      const text = this.render(node).trim();
      if (node.type === 'heading') {
        const title = text.replace(/^#+\s*/, '').replace(/\s*#+$/, '');
        const plain = title.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '');
        sections.push({ id: slug(plain), title: plain, depth: node.depth!, body: '' });
      } else if (text) {
        const section = sections.at(-1)!;
        section.body += (section.body ? '\n\n' : '') + text;
      }
    }
    return sections.filter((section) => section.title || section.body);
  }
}

const sectionsToMarkdown = (sections: Section[]) =>
  sections
    .map(({ title, depth, body }) =>
      [title && `${'#'.repeat(depth)} ${title}`, body].filter(Boolean).join('\n\n')
    )
    .join('\n\n');

async function readPage(file: string, homepage: string): Promise<Section[]> {
  const { createProcessor } = await import('@mdx-js/mdx');
  const source = fs.readFileSync(path.join(DOCS, file), 'utf-8');
  const tree = createProcessor({ format: 'mdx' }).parse(source) as unknown as MdxNode;
  const statements = (tree.children || [])
    .filter((node) => node.type === 'mdxjsEsm')
    .map((node) => node.value)
    .join('\n');
  // The page's imports are not exported: `demos` is the one its expressions need.
  const scope = evaluatePage(
    /\bas demos\b/.test(statements) ? `${statements}\nexport { demos };` : statements
  );
  return new PageRenderer(source, scope, homepage).sections(tree);
}

/* ------------------------------------------------------------------ */
/*  The two files                                                       */
/* ------------------------------------------------------------------ */

/** The component the package is named after: the one the examples import most. */
function mainComponent(packageName: string, markdown: string, components: string[]) {
  const counts = new Map(components.map((name) => [name, 0]));
  for (const [, names] of markdown.matchAll(
    new RegExp(`import \\{([^}]*)\\} from ['"]${packageName}['"]`, 'g')
  )) {
    for (const name of names.split(',').map((item) => item.trim())) {
      if (counts.has(name)) counts.set(name, counts.get(name)! + 1);
    }
  }
  return [...counts].sort(([, a], [, b]) => b - a)[0][0];
}

async function writeLlms() {
  const docgenPath = path.join(DOCS, 'docgen.json');
  if (!fs.existsSync(docgenPath)) {
    throw new Error('docs/docgen.json not found: run `yarn docgen` first.');
  }

  const pkg = PACKAGE;
  const slug = pkg.repository.split('/').at(-1).replace('.git', '');
  const docs = `https://gfazioli.github.io/${slug}/`;
  const { PACKAGE_DATA, STYLES_API_DATA } = evaluatePage(
    `export { PACKAGE_DATA } from './data';\nexport { STYLES_API_DATA } from './styles-api';`
  );

  const sections = await readPage('docs.mdx', docs);
  const upgrade = fs.existsSync(path.join(DOCS, 'migrations.mdx'))
    ? await readPage('migrations.mdx', docs)
    : [];
  const props = readProps(fs.readJsonSync(docgenPath));
  const page = sectionsToMarkdown(sections);
  const name = mainComponent(pkg.name, page, Object.keys(props));

  const imports = {
    component: `import { ${name} } from '${pkg.name}';`,
    styles: `import '${pkg.name}/styles.css';`,
    stylesLayer: `import '${pkg.name}/styles.layer.css';`,
  };

  const reference = [
    '## Props',
    ...Object.entries(props).map(
      ([component, own]) => `### ${component} props\n\n${propsTable(own)}`
    ),
    '## Styles API reference',
    ...Object.entries(STYLES_API_DATA).map(
      ([component, data]) => `### ${component}\n\n${stylesApiTables(component, data)}`
    ),
  ];

  const markdown = [
    `# ${pkg.name}`,
    `> ${PACKAGE_DATA.packageDescription}`,
    [
      `- Version: ${pkg.version}`,
      `- Install: \`npm install ${pkg.name}\``,
      `- Import: \`${imports.component}\``,
      `- Styles, required once at the root of the application, after \`@mantine/core/styles.css\`: \`${imports.styles}\``,
      `- Requires: ${Object.entries(pkg.peerDependencies)
        .map(([peer, range]) => `${peer} ${range}`)
        .join(', ')}`,
      `- Documentation: ${docs}`,
      `- Source: ${PACKAGE_DATA.repositoryUrl}`,
    ].join('\n'),
    page,
    ...reference,
    ...(upgrade.length ? [sectionsToMarkdown(upgrade)] : []),
  ].join('\n\n');

  const publicDir = path.join(DOCS, 'public');
  fs.ensureDirSync(publicDir);
  fs.writeFileSync(path.join(publicDir, 'llms.txt'), `${markdown}\n`);
  fs.writeJsonSync(path.join(publicDir, 'llms.json'), {
    slug,
    name,
    package: pkg.name,
    version: pkg.version,
    description: PACKAGE_DATA.packageDescription,
    docs,
    repository: PACKAGE_DATA.repositoryUrl,
    peerDependencies: pkg.peerDependencies,
    imports,
    sections,
    upgrade,
    props,
    stylesApi: STYLES_API_DATA,
  });

  warnings.forEach((warning) => signale.warn(`llms: ${warning}`));
  signale.success(
    `llms: ${sections.length} sections, ${Object.keys(props).length} components, ${Math.round(markdown.length / 1024)} KB`
  );
}

writeLlms().catch((error) => {
  signale.error('llms failed:', error);
  process.exit(1);
});
