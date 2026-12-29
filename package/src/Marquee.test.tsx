import { render, tests } from '@mantine-tests/core';
import { fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { Marquee, MarqueeProps, MarqueeStylesNames } from './Marquee';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const rootStyle = (container: HTMLElement) =>
  (container.querySelector('[data-orientation]') as HTMLElement).getAttribute('style') || '';

describe('Marquee', () => {
  // The suite core runs on its own Marquee: Styles API on root/content/group,
  // className, style (object, theme function, array), provider props, mod,
  // ref, extend and withProps.
  tests.itSupportsSystemProps<MarqueeProps, MarqueeStylesNames>({
    component: Marquee,
    props: { children: 'Test content' },
    children: false,
    displayName: 'Marquee',
    stylesApiSelectors: ['root', 'content', 'group'],
  });

  it('renders without crashing', () => {
    const { container } = render(
      <Marquee>
        <div>Test</div>
      </Marquee>
    );
    expect(container).toBeTruthy();
  });

  it('does not set data-fade-edges when fadeEdges is omitted', () => {
    const { container } = render(
      <Marquee>
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-fade-edges]')).toBeNull();
  });

  it('does not set data-fade-edges when fadeEdges={false}', () => {
    const { container } = render(
      <Marquee fadeEdges={false}>
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-fade-edges]')).toBeNull();
  });

  it('sets data-fade-edges="linear" when fadeEdges={true}', () => {
    const { container } = render(
      <Marquee fadeEdges>
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-fade-edges="linear"]')).not.toBeNull();
  });

  it('sets data-fade-edges="linear" when fadeEdges="linear"', () => {
    const { container } = render(
      <Marquee fadeEdges="linear">
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-fade-edges="linear"]')).not.toBeNull();
  });

  it('sets data-fade-edges="ellipse" when fadeEdges="ellipse"', () => {
    const { container } = render(
      <Marquee fadeEdges="ellipse">
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-fade-edges="ellipse"]')).not.toBeNull();
  });

  it('sets data-fade-edges="rect" when fadeEdges="rect"', () => {
    const { container } = render(
      <Marquee fadeEdges="rect">
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-fade-edges="rect"]')).not.toBeNull();
  });

  it('sets --marquee-fade-edge-size-x and -y to the same value for a single fadeEdgesSize', () => {
    const { container } = render(
      <Marquee fadeEdges="rect" fadeEdgesSize="md">
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-fade-edges="rect"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-fade-edge-size-x');
    expect(style).toContain('--marquee-fade-edge-size-y');
  });

  it('sets data-vertical when vertical={{ base: true }}', () => {
    const { container } = render(
      <Marquee vertical={{ base: true }}>
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-vertical]')).not.toBeNull();
  });

  it('does not set data-vertical when vertical={{ base: false }}', () => {
    const { container } = render(
      <Marquee vertical={{ base: false }}>
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-vertical]')).toBeNull();
  });

  it('sets independent --marquee-fade-edge-size-x and -y for a tuple fadeEdgesSize', () => {
    const { container } = render(
      <Marquee fadeEdges="rect" fadeEdgesSize={['md', 'xs']}>
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-fade-edges="rect"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-fade-edge-size-x');
    expect(style).toContain('--marquee-fade-edge-size-y');
  });

  it('sets --marquee-gap via inline style for a string gap value', () => {
    const { container } = render(
      <Marquee gap="md" fadeEdges="linear">
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-fade-edges="linear"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-gap');
  });

  it('sets --marquee-gap via inline style for a responsive gap object', () => {
    const { container } = render(
      <Marquee gap={{ base: 'xs' }} fadeEdges="linear">
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-fade-edges="linear"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-gap');
  });

  it('does not set data-variant for the default variant', () => {
    const { container } = render(
      <Marquee>
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-variant]')).toBeNull();
  });

  it('sets data-variant="isometric" when variant="isometric"', () => {
    const { container } = render(
      <Marquee variant="isometric">
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-variant="isometric"]')).not.toBeNull();
  });

  it('sets --marquee-tilt and --marquee-perspective from tilt/perspective props', () => {
    const { container } = render(
      <Marquee variant="isometric" tilt={40} perspective={1200}>
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-variant="isometric"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-tilt: 40deg');
    expect(style).toContain('--marquee-perspective: 1200px');
  });

  it('sets --marquee-rotate and --marquee-skew from rotate/skew props', () => {
    const { container } = render(
      <Marquee variant="isometric" rotate={30} skew={15}>
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-variant="isometric"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-rotate: 30deg');
    expect(style).toContain('--marquee-skew: 15deg');
  });

  it('sets data-variant="circle" when variant="circle"', () => {
    const { container } = render(
      <Marquee variant="circle">
        <div>A</div>
        <div>B</div>
      </Marquee>
    );
    expect(container.querySelector('[data-variant="circle"]')).not.toBeNull();
  });

  it('sets --marquee-radius-x and -y to the same value for a single radius', () => {
    const { container } = render(
      <Marquee variant="circle" radius={250}>
        <div>A</div>
      </Marquee>
    );
    const root = container.querySelector('[data-variant="circle"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-radius-x: 250px');
    expect(style).toContain('--marquee-radius-y: 250px');
  });

  it('sets independent --marquee-radius-x and -y for a [rx, ry] tuple', () => {
    const { container } = render(
      <Marquee variant="circle" radius={[300, 120]}>
        <div>A</div>
      </Marquee>
    );
    const root = container.querySelector('[data-variant="circle"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-radius-x: 300px');
    expect(style).toContain('--marquee-radius-y: 120px');
  });

  it('distributes children around the ring with --marquee-count and per-item --marquee-index', () => {
    const { container } = render(
      <Marquee variant="circle">
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </Marquee>
    );
    const ring = container.querySelector('[style*="--marquee-count"]') as HTMLElement;
    expect((ring.getAttribute('style') || '').replace(/\s/g, '')).toContain('--marquee-count:3');
    expect(ring.children).toHaveLength(3);
    const firstItem = ring.children[0] as HTMLElement;
    expect((firstItem.getAttribute('style') || '').replace(/\s/g, '')).toContain(
      '--marquee-index:0'
    );
  });

  it('marks an uneven ring only: an equal pair and a single number keep turning as one', () => {
    const ellipse = (props: MarqueeProps) =>
      (
        render(
          <Marquee {...props}>
            <div>Test</div>
          </Marquee>
        ).container.querySelector('[data-orientation]') as HTMLElement
      ).hasAttribute('data-ellipse');

    expect(ellipse({ variant: 'circle', radius: [270, 135] })).toBe(true);
    expect(ellipse({ variant: 'circle', radius: [200, 200] })).toBe(false);
    expect(ellipse({ variant: 'circle', radius: 200 })).toBe(false);
    expect(ellipse({ radius: [270, 135] })).toBe(false);
  });

  // An item that is added or moved starts its animation again. jsdom has no animations: the clocks
  // are written by hand, and the browsers' own part is checked on the CircleEllipseChanges story.
  describe('keeps the items of an uneven ring in step', () => {
    const clocks = new Map<string, any>();
    const list = (names: string[], radius: MarqueeProps['radius'] = [270, 135]) => (
      <Marquee variant="circle" radius={radius}>
        {names.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </Marquee>
    );

    beforeEach(() => {
      (Element.prototype as any).getAnimations = function getAnimations(this: Element) {
        return [clocks.get(this.textContent!)];
      };
    });

    afterEach(() => {
      delete (Element.prototype as any).getAnimations;
      clocks.clear();
    });

    it('puts a late item on the start time of the oldest', () => {
      clocks.set('a', { playState: 'running', startTime: 100, currentTime: 1500 });
      clocks.set('b', { playState: 'running', startTime: 100, currentTime: 1500 });
      const { rerender } = render(list(['a', 'b']));

      clocks.set('c', { playState: 'running', startTime: null, currentTime: 0 });
      rerender(list(['a', 'b', 'c']));
      expect(clocks.get('c').startTime).toBe(100);
      expect(clocks.get('a').startTime).toBe(100);

      clocks.set('c', { playState: 'running', startTime: 1600, currentTime: 0 });
      rerender(list(['c', 'a', 'b']));
      expect(clocks.get('c').startTime).toBe(100);
    });

    it('puts it at the same time while the ring is paused, when there is no start time', () => {
      clocks.set('a', { playState: 'paused', startTime: null, currentTime: 1500 });
      const { rerender } = render(list(['a']));
      clocks.set('b', { playState: 'paused', startTime: null, currentTime: 0 });
      rerender(list(['a', 'b']));
      expect(clocks.get('b')).toEqual({ playState: 'paused', startTime: null, currentTime: 1500 });
    });

    it('leaves an even ring alone: it turns as one', () => {
      clocks.set('a', { playState: 'running', startTime: 100, currentTime: 1500 });
      clocks.set('b', { playState: 'running', startTime: 1600, currentTime: 0 });
      render(list(['a', 'b'], 200));
      expect(clocks.get('b').startTime).toBe(1600);
    });
  });

  it('takes the floor of the ring away when h is set, and leaves it to the stylesheet otherwise', () => {
    const floor = (props: MarqueeProps) =>
      rootStyle(
        render(
          <Marquee variant="circle" radius={[300, 120]} {...props}>
            <div>Test</div>
          </Marquee>
        ).container
      ).match(/--marquee-ring-min-height:\s*([^;]+)/)?.[1];

    expect(floor({})).toBeUndefined();
    expect(floor({ mih: 100 })).toBeUndefined();
    expect(floor({ h: 150 })).toBe('0px');
    expect(floor({ h: { base: 150, sm: 300 } })).toBe('0px');
  });

  it('computes a non-zero --marquee-fade-angle for a rotated isometric plane', () => {
    const { container } = render(
      <Marquee variant="isometric" rotate={56} tilt={48}>
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-variant="isometric"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    const match = style.match(/--marquee-fade-angle:\s*([-\d.]+)deg/);
    expect(match).not.toBeNull();
    expect(Math.abs(parseFloat(match![1]))).toBeGreaterThan(1);
  });

  it('keeps --marquee-fade-angle at 0 for the default variant even when rotate is set', () => {
    const { container } = render(
      <Marquee rotate={56} fadeEdges="linear">
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-fade-edges="linear"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-fade-angle: 0deg');
  });

  it('maps orientation="vertical" onto data-vertical (core parity alias)', () => {
    const { container } = render(
      <Marquee orientation="vertical">
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-vertical]')).not.toBeNull();
  });

  it('does not set data-vertical for orientation="horizontal"', () => {
    const { container } = render(
      <Marquee orientation="horizontal">
        <div>Test</div>
      </Marquee>
    );
    expect(container.querySelector('[data-vertical]')).toBeNull();
  });

  it('treats fadeEdgeSize as an alias of fadeEdgesSize', () => {
    const { container } = render(
      <Marquee fadeEdges="rect" fadeEdgeSize="lg">
        <div>Test</div>
      </Marquee>
    );
    const root = container.querySelector('[data-fade-edges="rect"]') as HTMLElement;
    const style = root.getAttribute('style') || '';
    expect(style).toContain('--marquee-fade-edge-size-x');
    expect(style).toContain('--marquee-fade-edge-size-y');
  });

  describe('fadeEdgeColor', () => {
    it('paints the fade in a raw CSS color and marks the root', () => {
      const { container } = render(
        <Marquee fadeEdges="linear" fadeEdgeColor="#ff0000">
          <div>Test</div>
        </Marquee>
      );
      expect(container.querySelector('[data-fade-color]')).not.toBeNull();
      expect(rootStyle(container)).toContain('--marquee-fade-color: #ff0000');
    });

    it('resolves a theme color key and a key with a shade', () => {
      const { container: a } = render(
        <Marquee fadeEdges fadeEdgeColor="blue">
          <div>Test</div>
        </Marquee>
      );
      expect(rootStyle(a)).toContain('--marquee-fade-color: var(--mantine-color-blue-filled)');
      const { container: b } = render(
        <Marquee fadeEdges fadeEdgeColor="blue.3">
          <div>Test</div>
        </Marquee>
      );
      expect(rootStyle(b)).toContain('--marquee-fade-color: var(--mantine-color-blue-3)');
    });

    it('passes a CSS variable through untouched', () => {
      const { container } = render(
        <Marquee fadeEdges fadeEdgeColor="var(--mantine-color-body)">
          <div>Test</div>
        </Marquee>
      );
      expect(rootStyle(container)).toContain('--marquee-fade-color: var(--mantine-color-body)');
    });

    it('keeps the mask (no data-fade-color, no color variable) when fadeEdgeColor is omitted', () => {
      const { container } = render(
        <Marquee fadeEdges="rect">
          <div>Test</div>
        </Marquee>
      );
      expect(container.querySelector('[data-fade-color]')).toBeNull();
      expect(rootStyle(container)).not.toContain('--marquee-fade-color');
    });

    it('does nothing without fadeEdges, and never leaks the prop onto the DOM', () => {
      const { container } = render(
        <Marquee fadeEdgeColor="red">
          <div>Test</div>
        </Marquee>
      );
      expect(container.querySelector('[data-fade-color]')).toBeNull();
      expect(container.querySelector('[fadeedgecolor]')).toBeNull();
    });

    it('marks every fade shape and variant', () => {
      (['linear', 'ellipse', 'rect'] as const).forEach((shape) => {
        (['default', 'isometric', 'circle'] as const).forEach((variant) => {
          const { container, unmount } = render(
            <Marquee variant={variant} fadeEdges={shape} fadeEdgeColor="dark.7">
              <div>Test</div>
            </Marquee>
          );
          expect(
            container.querySelector(`[data-fade-edges="${shape}"][data-fade-color]`)
          ).not.toBeNull();
          unmount();
        });
      });
    });
  });
  describe('gap resolves through theme.spacing, like core', () => {
    const gapOf = (container: HTMLElement) =>
      rootStyle(container)
        .match(/--marquee-gap:\s*([^;]+)/)?.[1]
        .trim();

    it('defaults to theme.spacing.md', () => {
      const { container } = render(
        <Marquee>
          <div>Test</div>
        </Marquee>
      );
      expect(gapOf(container)).toBe('var(--mantine-spacing-md)');
    });

    it('maps every token onto theme.spacing', () => {
      (['xs', 'sm', 'md', 'lg', 'xl'] as const).forEach((token) => {
        const { container, unmount } = render(
          <Marquee gap={token}>
            <div>Test</div>
          </Marquee>
        );
        expect(gapOf(container)).toBe(`var(--mantine-spacing-${token})`);
        unmount();
      });
    });

    it('accepts a number, converted to rem like core', () => {
      const { container } = render(
        <Marquee gap={20}>
          <div>Test</div>
        </Marquee>
      );
      expect(gapOf(container)).toBe('calc(1.25rem * var(--mantine-scale))');
    });

    it('passes any other CSS value through', () => {
      const { container } = render(
        <Marquee gap="3vw">
          <div>Test</div>
        </Marquee>
      );
      expect(gapOf(container)).toBe('3vw');
    });

    it('resolves the base value of a responsive object through theme.spacing', () => {
      const { container } = render(
        <Marquee gap={{ base: 'xs', md: 40 }}>
          <div>Test</div>
        </Marquee>
      );
      expect(gapOf(container)).toBe('var(--mantine-spacing-xs)');
    });
  });

  describe('repeat copies', () => {
    it('keeps the first copy accessible and hides the others from screen readers and Tab', () => {
      const { container } = render(
        <Marquee repeat={3}>
          <a href="#news">News</a>
        </Marquee>
      );
      // Every copy still renders the content, so the loop stays seamless
      const links = Array.from(container.querySelectorAll('a[href="#news"]'));
      expect(links).toHaveLength(3);
      expect(links[0].closest('[aria-hidden]')).toBeNull();
      expect(links[0]).not.toHaveAttribute('tabindex');
      links.slice(1).forEach((link) => {
        expect(link.closest('[aria-hidden="true"]')).not.toBeNull();
        expect(link).toHaveAttribute('tabindex', '-1');
        // Not inert: a copy scrolled into view still takes a click
        expect(link.closest('[inert]')).toBeNull();
      });
    });

    it('takes the copies of content added later out of the Tab order too', async () => {
      const { container, rerender } = render(
        <Marquee>
          <span>Nothing to reach</span>
        </Marquee>
      );
      rerender(
        <Marquee>
          <button type="button">Later</button>
        </Marquee>
      );
      await waitFor(() => {
        const buttons = container.querySelectorAll('button');
        expect(buttons).toHaveLength(2);
        expect(buttons[0]).not.toHaveAttribute('tabindex');
        expect(buttons[1]).toHaveAttribute('tabindex', '-1');
      });
    });

    it('hides the copies in the isometric variant too', () => {
      const { container } = render(
        <Marquee variant="isometric">
          <a href="#news">News</a>
        </Marquee>
      );
      const links = Array.from(container.querySelectorAll('a[href="#news"]'));
      expect(links).toHaveLength(2);
      expect(links[0].closest('[aria-hidden]')).toBeNull();
      expect(links[1].closest('[aria-hidden="true"]')).not.toBeNull();
      expect(links[1]).toHaveAttribute('tabindex', '-1');
    });

    it('leaves the circle variant alone: it has no copies', () => {
      const { container } = render(
        <Marquee variant="circle">
          <a href="#a">A</a>
          <a href="#b">B</a>
        </Marquee>
      );
      expect(container.querySelectorAll('a')).toHaveLength(2);
      expect(container.querySelector('[aria-hidden], [tabindex]')).toBeNull();
    });
  });

  describe('pauseOnHover', () => {
    it('leaves the pause to CSS: no inline play state, before or after hover', () => {
      const { container } = render(
        <Marquee pauseOnHover>
          <div>Test</div>
        </Marquee>
      );
      const root = container.querySelector('[data-pause-on-hover]') as HTMLElement;
      expect(root.getAttribute('style') || '').not.toContain('--marquee-play-state');
      fireEvent.mouseEnter(root.firstElementChild as HTMLElement);
      expect(root.getAttribute('style') || '').not.toContain('--marquee-play-state');
    });

    it('marks the root in every variant, so one CSS rule covers hover and keyboard focus', () => {
      (['default', 'isometric', 'circle'] as const).forEach((variant) => {
        const { container, unmount } = render(
          <Marquee variant={variant} pauseOnHover>
            <a href="#a">A</a>
          </Marquee>
        );
        expect(container.querySelector('[data-pause-on-hover]')).not.toBeNull();
        unmount();
      });
    });
  });

  // A focused item out of view makes the browser scroll the root (#76). jsdom has no layout, so
  // the scroll is written by hand; the browsers' own part is checked on the FocusOutOfView story.
  describe('scrolls back when the focus leaves', () => {
    const setup = (props?: MarqueeProps) => {
      const { container } = render(
        <div>
          <Marquee pauseOnHover {...props}>
            <a href="#one">One</a>
            <a href="#two">Two</a>
          </Marquee>
          <button type="button">Outside</button>
        </div>
      );
      const root = container.querySelector('[data-orientation]') as HTMLElement;
      const [one, two] = Array.from(root.querySelectorAll('a'));
      const outside = container.querySelector('button') as HTMLButtonElement;
      const scroll = () => [root.scrollLeft, root.scrollTop];
      // jsdom's :active matches any element when the document has no focus
      jest.spyOn(root, 'matches').mockReturnValue(false);
      one.focus();
      root.scrollLeft = 400;
      root.scrollTop = 30;
      return { one, two, outside, scroll };
    };

    it('goes back to the start, on both axes, and still calls onBlur', () => {
      const onBlur = jest.fn();
      const { outside, scroll } = setup({ onBlur });
      outside.focus();
      expect(scroll()).toEqual([0, 0]);
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('calls an onBlur that comes with the attributes of the root', () => {
      const onBlur = jest.fn();
      const { outside, scroll } = setup({ attributes: { root: { onBlur } } });
      outside.focus();
      expect(scroll()).toEqual([0, 0]);
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('stays where it is while the focus moves inside the strip', () => {
      const { two, scroll } = setup();
      two.focus();
      expect(scroll()).toEqual([400, 30]);
    });

    it('stays where it is when the window loses the focus: the item is still the active one', () => {
      const { one, scroll } = setup();
      fireEvent.focusOut(one);
      expect(document.activeElement).toBe(one);
      expect(scroll()).toEqual([400, 30]);
    });
  });

  // Safari takes the focus away from a link when another one is pressed, without giving it to it
  it('waits for the click before it scrolls back, when the strip itself is pressed', () => {
    jest.useFakeTimers();
    const { container } = render(
      <Marquee pauseOnHover>
        <a href="#one">One</a>
      </Marquee>
    );
    const root = container.querySelector('[data-orientation]') as HTMLElement;
    const link = container.querySelector('a')!;
    const matches = jest.spyOn(root, 'matches').mockImplementation((s) => s === ':active');
    link.focus();
    root.scrollLeft = 400;
    link.blur();
    expect(root.scrollLeft).toBe(400);
    fireEvent.pointerUp(link);
    expect(root.scrollLeft).toBe(400);
    jest.runAllTimers();
    expect(root.scrollLeft).toBe(0);
    matches.mockRestore();
    jest.useRealTimers();
  });

  describe('drop-in parity with @mantine/core Marquee', () => {
    it('accepts HTML element props such as id and event handlers', () => {
      const onMouseEnter = jest.fn();
      const { container } = render(
        <Marquee id="logos" title="Logos" onMouseEnter={onMouseEnter}>
          <div>Test</div>
        </Marquee>
      );
      const root = container.querySelector('#logos') as HTMLElement;
      expect(root.getAttribute('title')).toBe('Logos');
      fireEvent.mouseEnter(root);
      expect(onMouseEnter).toHaveBeenCalledTimes(1);
    });

    it('forwards attributes to root, content and group instead of rendering them as one attribute', () => {
      const { container } = render(
        <Marquee
          attributes={{
            root: { 'data-probe': 'root' },
            content: { 'data-probe': 'content' },
            group: { 'data-probe': 'group' },
          }}
        >
          <div>Test</div>
        </Marquee>
      );
      expect(container.querySelector('[attributes]')).toBeNull();
      expect(container.querySelector('[data-probe="root"]')).not.toBeNull();
      expect(container.querySelector('[data-probe="content"]')).not.toBeNull();
      expect(container.querySelectorAll('[data-probe="group"]')).toHaveLength(2);
    });

    it('applies classNames to content and group in the isometric variant', () => {
      const { container } = render(
        <Marquee
          variant="isometric"
          classNames={{ content: 'probe-content', group: 'probe-group' }}
        >
          <div>Test</div>
        </Marquee>
      );
      expect(container.querySelector('.probe-content .probe-group')).not.toBeNull();
    });

    it('sets the data attributes core sets on the root', () => {
      const { container } = render(
        <Marquee orientation="vertical" reverse pauseOnHover>
          <div>Test</div>
        </Marquee>
      );
      const root = container.querySelector('[data-orientation]') as HTMLElement;
      expect(root.getAttribute('data-orientation')).toBe('vertical');
      expect(root.hasAttribute('data-reverse')).toBe(true);
      expect(root.hasAttribute('data-pause-on-hover')).toBe(true);
    });

    it('sets data-orientation="horizontal" and no reverse/pause attributes by default', () => {
      const { container } = render(
        <Marquee>
          <div>Test</div>
        </Marquee>
      );
      const root = container.querySelector('[data-orientation]') as HTMLElement;
      expect(root.getAttribute('data-orientation')).toBe('horizontal');
      expect(root.hasAttribute('data-reverse')).toBe(false);
      expect(root.hasAttribute('data-pause-on-hover')).toBe(false);
    });

    it('keeps the root state attributes on the resolved props over forwarded data attributes', () => {
      const { container } = render(
        <Marquee
          fadeEdges="linear"
          data-fade-edges="rect"
          attributes={{ root: { 'data-orientation': 'vertical' } as any }}
        >
          <div>Test</div>
        </Marquee>
      );
      const root = container.querySelector('[data-orientation]') as HTMLElement;
      expect(root.getAttribute('data-fade-edges')).toBe('linear');
      expect(root.getAttribute('data-orientation')).toBe('horizontal');
    });

    it('exposes varsResolver as a static property', () => {
      expect(typeof Marquee.varsResolver).toBe('function');
    });
  });
  describe('playing prop (#67)', () => {
    it.each(['default', 'isometric', 'circle'] as const)(
      'sets data-paused when playing={false} for variant=%s',
      (variant) => {
        const { container } = render(
          <Marquee playing={false} variant={variant}>
            <div>A</div>
            <div>B</div>
          </Marquee>
        );
        expect(container.querySelector('[data-paused]')).not.toBeNull();
      }
    );

    it('does not set data-paused when playing is true/omitted', () => {
      const { container, rerender } = render(
        <Marquee>
          <div>A</div>
        </Marquee>
      );
      expect(container.querySelector('[data-paused]')).toBeNull();
      rerender(
        <Marquee playing>
          <div>A</div>
        </Marquee>
      );
      expect(container.querySelector('[data-paused]')).toBeNull();
    });
  });
});

/**
 * jsdom has no layout and the CSS module is mocked, so these read the stylesheet source: they pin
 * the rule, not its effect, which was measured in a real browser (issue #70).
 */
describe('Marquee.module.css', () => {
  const css = readFileSync(join(__dirname, 'Marquee.module.css'), 'utf-8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  );

  it('keeps every copy at its natural size: the group never shrinks as a flex item', () => {
    // The body of the rule written for exactly `.group`
    const group = css.match(/^\.group\s*\{([^}]*)\}/m)![1];
    expect(group).toMatch(/flex-shrink:\s*0\s*;/);
    // and no other rule (vertical, reduced motion, a variant) sets it back
    expect(css.match(/flex-shrink:[^;]*/g)).toEqual(['flex-shrink: 0']);
  });

  it('runs the horizontal loop the other way right to left, wherever the direction comes from', () => {
    expect(css).toMatch(/\.root:dir\(rtl\)\s*\{\s*--_sign:\s*-1;/);
    expect(css).toMatch(/translateX\(calc\(\(-100% - var\(--marquee-gap\)\) \* var\(--_sign\)\)\)/);
  });

  it('gives an unsized ring a floor of twice its depth radius', () => {
    expect(css).toMatch(
      /min-height:\s*var\(--marquee-ring-min-height,\s*calc\(2 \* var\(--marquee-radius-y, 200px\)\)\)/
    );
  });

  it('gives the ring a height of its own, for an h with nothing to be a percentage of', () => {
    expect(css).toMatch(
      /\.stage::before\s*\{[^}]*height:\s*calc\(2 \* var\(--marquee-radius-y[^}]*max-height:\s*100%/
    );
  });

  it('moves the items of an uneven ring along the ellipse, and keeps the ring itself still', () => {
    expect(css).toMatch(/\.root\[data-ellipse\] \.ring\s*\{[^}]*animation:\s*none/);
    expect(css).toMatch(/\.root\[data-ellipse\] \.item\s*\{[^}]*animation:\s*marquee-ellipse/);
    // and reduced motion stops them, with a selector as strong as the one that starts them
    expect(css).toMatch(/\.root\[data-ellipse\] \.item\s*\{\s*animation:\s*none;/);
  });
});
