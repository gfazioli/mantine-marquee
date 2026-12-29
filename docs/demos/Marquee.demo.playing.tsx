import { Marquee } from '@gfazioli/mantine-marquee';
import { Button, Group, Paper, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';

function Demo() {
  const [playing, setPlaying] = useState(true);

  return (
    <>
      <Group mb="md">
        <Button onClick={() => setPlaying((value) => !value)}>{playing ? 'Pause' : 'Play'}</Button>
        <Text size="sm" c="dimmed">
          WCAG 2.2.2: a visible control to pause moving content
        </Text>
      </Group>
      <Marquee playing={playing} fadeEdges duration={30}>
        {['Mantine', 'Marquee', 'Split Pane', 'Window', 'Onboarding Tour'].map((label) => (
          <Paper key={label} withBorder radius="md" px="lg" py="sm">
            {label}
          </Paper>
        ))}
      </Marquee>
    </>
  );
}

const code = `
import { Marquee } from '@gfazioli/mantine-marquee';
import { Button, Group, Paper, Text } from '@mantine/core';
import { useState } from 'react';

function Demo() {
  const [playing, setPlaying] = useState(true);

  return (
    <>
      <Group mb="md">
        <Button onClick={() => setPlaying((value) => !value)}>
          {playing ? 'Pause' : 'Play'}
        </Button>
        <Text size="sm" c="dimmed">
          WCAG 2.2.2: a visible control to pause moving content
        </Text>
      </Group>
      <Marquee playing={playing} fadeEdges duration={30}>
        {['Mantine', 'Marquee', 'Split Pane', 'Window', 'Onboarding Tour'].map((label) => (
          <Paper key={label} withBorder radius="md" px="lg" py="sm">
            {label}
          </Paper>
        ))}
      </Marquee>
    </>
  );
}
`;

export const playing: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
