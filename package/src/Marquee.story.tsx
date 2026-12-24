import { Badge, Box, Button, Group, Stack } from '@mantine/core';
import React, { useState } from 'react';
import { Marquee, MarqueeProps } from './Marquee';

export default {
  title: 'Marquee',
  args: {
    reverse: false,
    repeat: 3,
    vertical: false,
    pauseOnHover: false,
    duration: 10,
    fadeEdges: false,
    fadeEdgesSize: 'xs',
    gap: 'md',
    variant: 'default',
    tilt: 45,
    perspective: 800,
    rotate: 0,
    skew: 0,
    radius: 200,
  },
  argTypes: {
    repeat: { control: { type: 'range', min: 2, max: 20, step: 1 } },
    duration: { control: { type: 'range', min: 0.1, max: 20, step: 0.1 } },
    fadeEdges: { control: { type: 'select' }, options: [false, 'linear', 'ellipse', 'rect'] },
    fadeEdgesSize: {
      control: { type: 'select' },
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    variant: { control: { type: 'select' }, options: ['default', 'isometric', 'circle'] },
    tilt: { control: { type: 'range', min: -80, max: 80, step: 1 } },
    perspective: { control: { type: 'range', min: 200, max: 3000, step: 50 } },
    rotate: { control: { type: 'range', min: -180, max: 180, step: 1 } },
    skew: { control: { type: 'range', min: -60, max: 60, step: 1 } },
    radius: { control: { type: 'range', min: 80, max: 420, step: 10 } },
  },
};

export function Usage(props: MarqueeProps) {
  return (
    <Marquee {...props} h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function Isometric(props: MarqueeProps) {
  return (
    <Marquee {...props} variant="isometric" h={320}>
      <Box bg="red" p="md" w="200px" h={120} c="white">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px" h={120}>
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px" h={120} c="white">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px" h={120}>
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function Circle(props: MarqueeProps) {
  return (
    <Marquee {...props} variant="circle" h={440}>
      {['red', 'cyan', 'blue', 'lime', 'orange', 'grape', 'teal', 'pink'].map((bg, i) => (
        <Box key={bg} bg={bg} p="md" w={150} h={90} c="white" fw={600}>
          Item #{i + 1}
        </Box>
      ))}
    </Marquee>
  );
}

export function FadeLinear(props: MarqueeProps) {
  return (
    <Marquee {...props} fadeEdges="linear" fadeEdgesSize="sm" h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function FadeEllipse(props: MarqueeProps) {
  return (
    <Marquee {...props} fadeEdges="ellipse" fadeEdgesSize="md" h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function FadeEllipseVertical(props: MarqueeProps) {
  return (
    <Marquee {...props} fadeEdges="ellipse" fadeEdgesSize="md" vertical h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function FadeColor(props: MarqueeProps) {
  const items = (
    <>
      <Box bg="red" p="md" w="160px" c="white">
        Item #1
      </Box>
      <Box bg="cyan" p="md" w="160px">
        Item #2
      </Box>
      <Box bg="blue" p="md" w="160px" c="white">
        Item #3
      </Box>
      <Box bg="lime" p="md" w="160px">
        Item #4
      </Box>
    </>
  );
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
      {(['default', 'isometric', 'circle'] as const).map((variant) =>
        (['linear', 'ellipse', 'rect'] as const).map((shape) => (
          <div key={`${variant}-${shape}`}>
            <div style={{ marginBottom: 4, fontWeight: 600 }}>
              {variant} / {shape}
            </div>
            <Marquee
              {...props}
              variant={variant}
              fadeEdges={shape}
              fadeEdgesSize="md"
              fadeEdgeColor="grape.9"
              radius={140}
              h={variant === 'default' ? 120 : 280}
              style={{ border: '1px solid gray' }}
            >
              {items}
            </Marquee>
          </div>
        ))
      )}
    </div>
  );
}

export function FadeColorVertical(props: MarqueeProps) {
  return (
    <Marquee
      {...props}
      vertical
      fadeEdges
      fadeEdgesSize="md"
      fadeEdgeColor="orange"
      h={300}
      w={220}
    >
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function PauseOnHoverAndFocus(props: MarqueeProps) {
  return (
    <Marquee {...props} pauseOnHover duration={8}>
      {['One', 'Two', 'Three', 'Four'].map((label) => (
        <a key={label} href={`#${label}`} style={{ padding: 16, display: 'block' }}>
          Link {label}
        </a>
      ))}
    </Marquee>
  );
}

export function FadeEdgesSizes(props: MarqueeProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <div key={size}>
          <div style={{ marginBottom: 4, fontWeight: 600 }}>fadeEdgesSize=&quot;{size}&quot;</div>
          <Marquee {...props} fadeEdges="linear" fadeEdgesSize={size}>
            <Box bg="blue" p="md" w="200px" c="white">
              Item #1
            </Box>
            <Box bg="cyan" p="md" w="200px">
              Item #2
            </Box>
            <Box bg="teal" p="md" w="200px" c="white">
              Item #3
            </Box>
            <Box bg="lime" p="md" w="200px">
              Item #4
            </Box>
          </Marquee>
        </div>
      ))}
    </div>
  );
}

export function FadeRect(props: MarqueeProps) {
  return (
    <Marquee {...props} fadeEdges="rect" fadeEdgesSize="md" h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function FadeRectTuple(props: MarqueeProps) {
  return (
    <Marquee {...props} fadeEdges="rect" fadeEdgesSize={['lg', 'xs']} h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function ResponsiveVertical(props: MarqueeProps) {
  return (
    <Marquee {...props} vertical={{ base: true, md: false }} h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function ResponsiveGap(props: MarqueeProps) {
  return (
    <Marquee {...props} gap={{ base: 'xs', md: 'xl' }} fadeEdges="linear" h={300}>
      <Box bg="red" p="md" w="200px">
        Hello World #1
      </Box>
      <Box bg="cyan" p="md" w="200px">
        Hope you like it #2
      </Box>
      <Box bg="blue" p="md" w="200px">
        Have a nice day #3
      </Box>
      <Box bg="lime" p="md" w="200px">
        Goodbye #4
      </Box>
    </Marquee>
  );
}

export function Multiple(props: MarqueeProps) {
  return (
    <>
      {' '}
      <Marquee {...props}>
        <Box bg="red" p="md" w="200px">
          Hello World #1
        </Box>
        <Box bg="cyan" p="md" w="200px">
          Hope you like it #2
        </Box>
        <Box bg="blue" p="md" w="200px">
          Have a nice day #3
        </Box>
        <Box bg="lime" p="md" w="200px">
          Goodbye #4
        </Box>
      </Marquee>
      <Marquee {...props} reverse>
        <Box bg="red" p="md" w="200px">
          Hello World #1
        </Box>
        <Box bg="cyan" p="md" w="200px">
          Hope you like it #2
        </Box>
        <Box bg="blue" p="md" w="200px">
          Have a nice day #3
        </Box>
        <Box bg="lime" p="md" w="200px">
          Goodbye #4
        </Box>
      </Marquee>
    </>
  );
}

const LINKS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];

const links = LINKS.map((label) => (
  <a key={label} href={`#${label}`} style={{ padding: 16, display: 'block', width: 180 }}>
    Link {label}
  </a>
));

const ringItems = ['red', 'cyan', 'blue', 'lime', 'orange', 'grape', 'teal', 'pink'].map(
  (bg, i) => (
    <Box key={bg} bg={bg} w={i === 0 ? 110 : 70} h={50} c="white">
      #{i + 1}
    </Box>
  )
);

/** Right to left the loop runs the other way, and never leaves the box blank (#69) */
export function RightToLeft(props: MarqueeProps) {
  return (
    <Stack dir="rtl" w={700}>
      <Marquee {...props}>{links}</Marquee>
      <Marquee {...props} reverse>
        {links}
      </Marquee>
      <Marquee {...props} variant="isometric" h={200}>
        {links}
      </Marquee>
      <div dir="ltr">
        <Marquee {...props}>{links}</Marquee>
      </div>
    </Stack>
  );
}

/** Tab to a link out of view, then click outside: the strip starts again from its place (#76) */
export function FocusOutOfView(props: MarqueeProps) {
  return (
    <Stack w={500}>
      <Marquee {...props} pauseOnHover duration={8}>
        {links}
      </Marquee>
      <Marquee {...props} pauseOnHover duration={8} vertical h={150}>
        {links}
      </Marquee>
      <button type="button">Outside</button>
    </Stack>
  );
}

/** Room for the focus outline of items as tall, or as wide, as the strip (#78) */
export function FocusOutlineRoom(props: MarqueeProps) {
  return (
    <Stack w={500}>
      <Marquee {...props} pauseOnHover p={4}>
        {links}
      </Marquee>
      <Marquee {...props} pauseOnHover vertical h={150} w={188} p={4}>
        {links}
      </Marquee>
    </Stack>
  );
}

/** Two radii: the ellipse keeps its width and its depth while the items go round it (#77) */
export function CircleEllipse(props: MarqueeProps) {
  return (
    <Marquee {...props} variant="circle" radius={[270, 135]} h={340}>
      {ringItems}
    </Marquee>
  );
}

/** Add an item and move the last one first: the gaps stay even */
export function CircleEllipseChanges(props: MarqueeProps) {
  const [names, setNames] = useState(['One', 'Two', 'Three', 'Four', 'Five', 'Six']);
  return (
    <Stack>
      <Marquee {...props} variant="circle" radius={[270, 135]} h={340}>
        {names.map((name) => (
          <Badge key={name}>{name}</Badge>
        ))}
      </Marquee>
      <Group>
        <Button onClick={() => setNames((list) => [...list, `Item ${list.length + 1}`])}>
          Add
        </Button>
        <Button onClick={() => setNames((list) => [list.at(-1)!, ...list.slice(0, -1)])}>
          Last first
        </Button>
      </Group>
    </Stack>
  );
}

/** `h` is the height of the ring's box, whatever the radius; without it the ring still shows (#79) */
export function CircleHeights(props: MarqueeProps) {
  return (
    <Stack>
      <Marquee {...props} variant="circle" radius={150} h={180} bg="gray.1">
        {ringItems}
      </Marquee>
      <Marquee {...props} variant="circle" radius={150} bg="gray.1">
        {ringItems}
      </Marquee>
      {(['100%', '50%', 'auto'] as const).map((h) => (
        <div key={h} data-parent="no-height">
          <Marquee {...props} variant="circle" radius={150} h={h} bg="gray.1">
            {ringItems}
          </Marquee>
        </div>
      ))}
      <div data-parent="sm-only">
        <Marquee {...props} variant="circle" radius={150} h={{ sm: 180 }} bg="gray.1">
          {ringItems}
        </Marquee>
      </div>
      <div data-parent="120px" style={{ height: 120 }}>
        <Marquee {...props} variant="circle" radius={150} h="100%" bg="gray.1">
          {ringItems}
        </Marquee>
      </div>
    </Stack>
  );
}
