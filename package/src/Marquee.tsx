import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  Factory,
  factory,
  getSize,
  getSpacing,
  getThemeColor,
  MantineBreakpoint,
  MantineColor,
  MantineSize,
  MantineSpacing,
  StylesApiProps,
  useMatches,
  useProps,
  useStyles,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import React from 'react';
import classes from './Marquee.module.css';

export type MarqueeVertical = boolean | Partial<Record<MantineBreakpoint, boolean>>;

/** What the Tab key can reach, inside a copy: those leave the Tab order. */
const COPY_FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button',
  'input',
  'select',
  'textarea',
  'iframe',
  'summary',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
]
  .map((selector) => `:scope > [aria-hidden] ${selector}`)
  .join(', ');

/**
 * The copies after the first only make the loop: `aria-hidden`, so a screen reader reads each item
 * once, in the first copy, and their links and buttons out of the Tab order. Not `inert`: a copy
 * scrolled into view must still take a click. Runs again as the content changes.
 */
function useCopiesOutOfTabOrder(content: HTMLDivElement | null) {
  React.useEffect(() => {
    if (!content) {
      return undefined;
    }
    const unfocus = () =>
      content.querySelectorAll(COPY_FOCUSABLE).forEach((element) => {
        // Only when it changes, or the observer below would wake on its own write
        if (element.getAttribute('tabindex') !== '-1') {
          element.setAttribute('tabindex', '-1');
        }
      });
    unfocus();
    const observer = new MutationObserver(unfocus);
    observer.observe(content, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['tabindex', 'href', 'contenteditable', 'controls'],
    });
    return () => observer.disconnect();
  }, [content]);
}

/**
 * In an uneven ring every item has its own animation, and one that is added, or moved in the list,
 * starts it again from the first frame: out of step with the rest, and on top of another item.
 * Each change of `order` puts them all back on the clock of the one that has run the longest.
 */
function useItemsInStep(ring: HTMLDivElement | null, order: string) {
  useIsomorphicEffect(() => {
    const animations = Array.from(ring?.children ?? []).flatMap(
      (item) => item.getAnimations?.() ?? []
    );
    const elapsed = (animation: Animation) => Number(animation.currentTime ?? 0);
    const [clock] = [...animations].sort((a, b) => elapsed(b) - elapsed(a));
    animations.forEach((animation) => {
      // The start time is exact, but there is none while the ring is paused
      if (clock.startTime !== null && animation.playState === 'running') {
        animation.startTime = clock.startTime;
      } else {
        animation.currentTime = clock.currentTime;
      }
    });
  }, [ring, order]);
}

/**
 * Gap between the repeated copies: a `theme.spacing` key, a number (converted
 * to rem) or any CSS value, like `@mantine/core` Marquee, or a responsive
 * object of those, e.g. `{ base: 'xs', md: 'xl' }`.
 */
export type MarqueeGap = MantineSpacing | Partial<Record<MantineBreakpoint, MantineSpacing>>;

export type MarqueeFadeEdges = boolean | 'linear' | 'ellipse' | 'rect';

export type MarqueeFadeEdgesSize =
  | MantineSize
  | (string & {})
  | [MantineSize | (string & {}), MantineSize | (string & {})];

/**
 * Display variant. `default` is the classic 2D scroll (existing behavior);
 * `isometric` lays the scroll on a plane tilted in 3D space; `circle`
 * distributes the children around a rotating 3D ellipse ring.
 */
export type MarqueeVariant = 'default' | 'isometric' | 'circle';

/** Scroll orientation — alias of `vertical`, matching `@mantine/core` Marquee. */
export type MarqueeOrientation = 'horizontal' | 'vertical';

/**
 * Ring radius for the `circle` variant, in pixels. A single number makes a
 * circular ring; a `[rx, ry]` tuple makes an ellipse (`rx` = horizontal radius,
 * `ry` = depth radius).
 */
export type MarqueeRadius = number | [number, number];

function resolveRadius(radius: MarqueeRadius | undefined): { x: number; y: number } {
  if (Array.isArray(radius)) {
    return { x: radius[0], y: radius[1] };
  }
  const r = radius ?? 200;
  return { x: r, y: r };
}

function resolveFadeEdges(
  value: MarqueeFadeEdges | undefined
): 'linear' | 'ellipse' | 'rect' | undefined {
  if (value === true || value === 'linear') {
    return 'linear';
  }
  if (value === 'ellipse') {
    return 'ellipse';
  }
  if (value === 'rect') {
    return 'rect';
  }
  return undefined;
}

function resolveFadeEdgeSize(fadeEdgesSize: MarqueeFadeEdgesSize | undefined) {
  if (fadeEdgesSize === undefined) {
    return { single: undefined, x: undefined, y: undefined };
  }
  if (Array.isArray(fadeEdgesSize)) {
    const [xVal, yVal] = fadeEdgesSize;
    const resolvedX = getSize(xVal, 'marquee-fade-edge-size');
    const resolvedY = getSize(yVal, 'marquee-fade-edge-size');
    return { single: resolvedX, x: resolvedX, y: resolvedY };
  }
  const resolved = getSize(fadeEdgesSize, 'marquee-fade-edge-size');
  return { single: resolved, x: resolved, y: resolved };
}

export type MarqueeStylesNames =
  | 'root'
  | 'content'
  | 'group'
  | 'stage'
  | 'plane'
  | 'tilt'
  | 'ring'
  | 'item';

export type MarqueeCssVariables = {
  root:
    | '--marquee-animation-direction'
    | '--marquee-duration'
    | '--marquee-fade-edge-size'
    | '--marquee-fade-edge-size-x'
    | '--marquee-fade-edge-size-y'
    | '--marquee-fade-color'
    | '--marquee-tilt'
    | '--marquee-perspective'
    | '--marquee-rotate'
    | '--marquee-skew'
    | '--marquee-fade-angle'
    | '--marquee-radius-x'
    | '--marquee-radius-y'
    | '--marquee-ring-min-height';
};

export interface MarqueeBaseProps {
  /**
   * Reverse animation direction
   */
  reverse?: boolean;

  /**
   * Number of times to clone the children. Minimum value is 2.
   */
  repeat?: number;

  /**
   * Vertical layout. Accepts a boolean or a responsive breakpoint object,
   * e.g. `{ base: true, lg: false }`.
   */
  vertical?: MarqueeVertical;

  /**
   * Scroll orientation. Alias of `vertical` provided for drop-in parity with
   * `@mantine/core` Marquee. When set, it takes precedence over `vertical`.
   */
  orientation?: MarqueeOrientation;

  /**
   * Pause the animation while the pointer is over the marquee, or while an
   * element inside it has keyboard focus (`:focus-visible`). On keyboard focus
   * the copies also go back to where they start, so the focused link, always in
   * the first copy, is in view.
   * Driven by CSS: no re-render, and it works before hydration.
   */
  pauseOnHover?: boolean;

  /**
   * Whether the marquee is animating. `false` pauses every variant at the
   * current frame through `--marquee-play-state` (CSS-driven). Combines with
   * `pauseOnHover`, focus pausing and reduced motion.
   * @default true
   */
  playing?: boolean;

  /**
   * Animation speed/duration in seconds. Minimum value is 0.1.
   * Note: `@mantine/core` Marquee measures `duration` in milliseconds — here it
   * is in seconds (core `duration={100000}` ≈ `duration={100}`).
   */
  duration?: number;

  /**
   * Add fade edges. When `true` or `"linear"`, applies a linear gradient mask
   * on the leading/trailing scroll edges. When `"ellipse"`, applies a radial
   * elliptical mask that fades all around the border. When `"rect"`, applies
   * two intersected linear gradients that fade all 4 edges independently.
   */
  fadeEdges?: MarqueeFadeEdges;

  /**
   * Fade edges size. Accepts a single value applied to all edges,
   * or a `[horizontal, vertical]` tuple for independent axis control.
   * Tuple values always refer to `[x, y]` regardless of scroll direction.
   */
  fadeEdgesSize?: MarqueeFadeEdgesSize;

  /**
   * Alias of `fadeEdgesSize` (the singular spelling used by `@mantine/core`
   * Marquee), provided for drop-in parity. `fadeEdgesSize` wins when both are set.
   */
  fadeEdgeSize?: MarqueeFadeEdgesSize;

  /**
   * Paint the fade edges in this color instead of masking them to transparent.
   * Accepts any CSS color or a theme color key (`'blue'`, `'blue.3'`, `'dark.7'`),
   * like `@mantine/core` Marquee, and works with every `fadeEdges` shape and
   * variant. `fadeEdges` still turns the fade on. Without it (the default) the
   * edges are a CSS mask, which fades into whatever is behind the marquee.
   */
  fadeEdgeColor?: MantineColor | (string & {});

  /**
   * Gap between the repeated copies: a key of `theme.spacing`, a number
   * (converted to rem) or any CSS value, as in `@mantine/core` Marquee. Also
   * accepts a responsive breakpoint object, e.g. `{ base: 'xs', md: 'xl' }`.
   * @default 'md'
   */
  gap?: MarqueeGap;

  /**
   * Plane inclination in degrees — the `rotateX` angle. For `isometric` it tips
   * the scroll plane back; for `circle` it is the viewing angle of the ring
   * (how much it is seen from above). Ignored by the `default` variant.
   * @default 45
   */
  tilt?: number;

  /**
   * CSS `perspective` in pixels applied to the 3D stage for the `isometric` and
   * `circle` variants. Smaller values exaggerate depth. Ignored by `default`.
   * @default 800
   */
  perspective?: number;

  /**
   * Ring radius in pixels for the `circle` variant. A single number makes a
   * circular ring; a `[rx, ry]` tuple makes an ellipse (`rx` = horizontal
   * radius, `ry` = depth radius) that keeps its shape while the items travel
   * along it. Ignored by other variants.
   * @default 200
   */
  radius?: MarqueeRadius;

  /**
   * In-plane rotation in degrees for the `isometric` variant — the `rotateZ`
   * angle applied after `tilt`. Combine with `tilt` for a classic ¾ isometric
   * (2.5D) look. Ignored by other variants.
   * @default 0
   */
  rotate?: number;

  /**
   * Horizontal shear in degrees for the `isometric` variant — the `skewX`
   * angle applied to the plane. Useful to dial in a sheared/isometric look.
   * Ignored by other variants.
   * @default 0
   */
  skew?: number;

  /** Content */
  children?: React.ReactNode;
}

export interface MarqueeProps
  extends BoxProps, MarqueeBaseProps, StylesApiProps<MarqueeFactory>, ElementProps<'div'> {}

export type MarqueeFactory = Factory<{
  props: MarqueeProps;
  ref: HTMLDivElement;
  stylesNames: MarqueeStylesNames;
  vars: MarqueeCssVariables;
  variant: MarqueeVariant;
}>;

export const defaultProps: Partial<MarqueeProps> = {
  reverse: false,
  repeat: 2,
  vertical: false,
  pauseOnHover: false,
  playing: true,
  duration: 20,
  fadeEdges: false,
  fadeEdgesSize: 'xs',
  gap: 'md',
  variant: 'default',
  tilt: 45,
  perspective: 800,
  rotate: 0,
  skew: 0,
  radius: 200,
};

const varsResolver = createVarsResolver<MarqueeFactory>(
  (
    theme,
    {
      reverse,
      duration,
      fadeEdgesSize,
      fadeEdgeColor,
      tilt,
      perspective,
      rotate,
      skew,
      radius,
      variant,
      h,
    }
  ) => {
    const { single, x, y } = resolveFadeEdgeSize(fadeEdgesSize);
    const ringRadius = resolveRadius(radius);
    // Linear fade follows the projected scroll axis when the isometric plane is
    // rotated, so it keeps fading the leading/trailing items instead of the
    // (now empty) screen left/right edges. atan2 of the local +X axis projected
    // to screen: rotateZ spins it, rotateX foreshortens its Y; skewX leaves the
    // scroll axis itself unchanged, so it does not enter the angle.
    const tiltRad = ((tilt ?? 45) * Math.PI) / 180;
    const rotateRad = ((rotate ?? 0) * Math.PI) / 180;
    const fadeAngle =
      variant === 'isometric'
        ? (Math.atan2(Math.sin(rotateRad) * Math.cos(tiltRad), Math.cos(rotateRad)) * 180) / Math.PI
        : 0;
    return {
      root: {
        '--marquee-animation-direction': reverse ? 'reverse' : 'normal',
        '--marquee-duration': `${duration || 20}s`,
        '--marquee-fade-edge-size': single,
        '--marquee-fade-edge-size-x': x,
        '--marquee-fade-edge-size-y': y,
        '--marquee-fade-color': fadeEdgeColor ? getThemeColor(fadeEdgeColor, theme) : undefined,
        '--marquee-tilt': `${tilt ?? 45}deg`,
        '--marquee-perspective': `${perspective ?? 800}px`,
        '--marquee-rotate': `${rotate ?? 0}deg`,
        '--marquee-skew': `${skew ?? 0}deg`,
        '--marquee-fade-angle': `${fadeAngle}deg`,
        '--marquee-radius-x': `${ringRadius.x}px`,
        '--marquee-radius-y': `${ringRadius.y}px`,
        '--marquee-ring-min-height': h === undefined ? undefined : '0px',
      },
    };
  }
);

export const Marquee = factory<MarqueeFactory>((_props) => {
  // Normalize the `@mantine/core`-parity aliases BEFORE defaults are applied:
  // `orientation` maps onto `vertical`, `fadeEdgeSize` onto `fadeEdgesSize`.
  const normalizedProps = {
    ..._props,
    vertical:
      _props.orientation !== undefined ? _props.orientation === 'vertical' : _props.vertical,
    fadeEdgesSize: _props.fadeEdgesSize ?? _props.fadeEdgeSize,
  };

  const props = useProps('Marquee', defaultProps, normalizedProps);

  const {
    reverse,
    repeat,
    vertical,
    pauseOnHover,
    playing,
    duration,
    fadeEdges,
    fadeEdgesSize,
    fadeEdgeColor,
    gap,
    variant,
    tilt,
    perspective,
    rotate,
    skew,
    radius,

    // alias props — consumed during normalization above; pulled out so they
    // never leak onto the DOM via `...others`.
    orientation,
    fadeEdgeSize,

    classNames,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    children,
    className,
    onBlur,

    ...others
  } = props;

  const fadeShape = resolveFadeEdges(fadeEdges);
  const ringRadius = resolveRadius(radius);

  // To show a focused item the browser scrolls the root, and nothing would scroll it back:
  // the strip would run on with that offset. Not while the focus moves inside the strip, nor
  // when the window loses it (the item is still the document's active element).
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    (onBlur ?? rootProps.onBlur)?.(event);
    const root = event.currentTarget;
    const scrollBack = () => {
      if (!root.contains(root.ownerDocument.activeElement)) {
        root.scrollLeft = 0;
        root.scrollTop = 0;
      }
    };
    if (root.contains(event.relatedTarget)) {
      return;
    }
    if (root.matches(':active')) {
      // Safari does not focus a link that is clicked. Pressed on one, the strip waits for the
      // click: moved now, it would take the link away from under the pointer.
      root.ownerDocument.addEventListener('pointerup', () => setTimeout(scrollBack), {
        once: true,
      });
    } else {
      scrollBack();
    }
  };

  const [content, setContent] = React.useState<HTMLDivElement | null>(null);
  useCopiesOutOfTabOrder(content);

  const isEllipse = variant === 'circle' && ringRadius.x !== ringRadius.y;
  const ringItems = (variant === 'circle' ? React.Children.toArray(children) : []).map(
    (child, index) => ({
      key: (React.isValidElement(child) && child.key) || `marquee-ring-item-${index}`,
      child,
    })
  );
  const [ring, setRing] = React.useState<HTMLDivElement | null>(null);
  useItemsInStep(isEllipse ? ring : null, ringItems.map(({ key }) => key).join());

  const resolvedVertical =
    useMatches<boolean | undefined>(
      typeof vertical === 'object' && vertical !== null ? vertical : { base: !!vertical }
    ) ?? false;

  const resolvedGap =
    useMatches<MantineSpacing | undefined>(
      typeof gap === 'object' && gap !== null ? gap : { base: gap }
    ) ?? 'md';

  const getStyles = useStyles<MarqueeFactory>({
    name: 'Marquee',
    props,
    classes,
    className,
    // An array, not a spread: `style` may be a theme function or an array too.
    style: [
      style,
      {
        '--marquee-direction': resolvedVertical ? 'column' : 'row',
        '--marquee-gap': getSpacing(resolvedGap),
      },
    ],
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  // One `group` per copy of the children. The key carries gap and duration so
  // that changing either remounts the copies and restarts them in step.
  const renderLoop = () => {
    const groupProps = getStyles('group');
    return (
      <Box {...getStyles('content')} ref={setContent}>
        {Array.from({ length: Math.max(repeat ?? 2, 2) }, (_, i) => (
          <div
            key={`marquee-item-${repeat}-${resolvedGap}-${duration}-${i}`}
            {...groupProps}
            aria-hidden={i > 0 || undefined}
            data-vertical={resolvedVertical || undefined}
          >
            {children}
          </div>
        ))}
      </Box>
    );
  };

  // `circle` replaces the clone+translate loop: children are distributed once
  // around the ellipse ring (one positioned `.item` per child) and the ring
  // rotates. The seamless animation is the ring's rotateY (0 ≡ 360), no clones.
  const renderRing = () => {
    const ringStyles = getStyles('ring');
    const itemStyles = getStyles('item');
    return (
      <Box {...getStyles('stage')}>
        <div {...getStyles('tilt')}>
          <div
            {...ringStyles}
            ref={setRing}
            style={{
              ...ringStyles.style,
              ['--marquee-count' as any]: React.Children.count(children),
            }}
          >
            {ringItems.map(({ key, child }, index) => (
              <div
                key={key}
                {...itemStyles}
                style={{ ...itemStyles.style, ['--marquee-index' as any]: index }}
              >
                {child}
              </div>
            ))}
          </div>
        </div>
      </Box>
    );
  };

  // Any, because `attributes` may bring in more than a class and a style, such as an onBlur
  const rootProps: Record<string, any> = getStyles('root');

  return (
    <Box
      {...rootProps}
      {...others}
      onBlur={handleBlur}
      // Written after `...others`, not through `mod` (which Box spreads before
      // the remaining props): the state the CSS reads must come from the props.
      data-variant={variant === 'default' ? undefined : variant}
      data-fade-edges={fadeShape}
      data-fade-color={fadeShape && fadeEdgeColor ? true : undefined}
      data-vertical={resolvedVertical || undefined}
      data-orientation={resolvedVertical ? 'vertical' : 'horizontal'}
      data-reverse={reverse || undefined}
      data-pause-on-hover={pauseOnHover || undefined}
      data-paused={playing === false || undefined}
      data-ellipse={isEllipse || undefined}
    >
      {variant === 'isometric' ? (
        <Box {...getStyles('stage')}>
          <Box {...getStyles('plane')}>{renderLoop()}</Box>
        </Box>
      ) : variant === 'circle' ? (
        renderRing()
      ) : (
        renderLoop()
      )}
    </Box>
  );
});

Marquee.classes = classes;
Marquee.varsResolver = varsResolver;
Marquee.displayName = 'Marquee';
