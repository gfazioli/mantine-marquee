# Mantine Marquee Component

<img alt="Mantine Marquee" src="https://mantine-extensions.vercel.app/images/mantine-marquee.jpeg" />

<div align="center">
  
  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-marquee?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-marquee)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-marquee?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-marquee)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-marquee?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-marquee)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-marquee?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-marquee.svg" width="880" alt="mantine-marquee at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Marquee](https://gfazioli.github.io/mantine-marquee/) is a versatile React component for the Mantine ecosystem that renders continuous, seamless scrolling of any child elements—cards, boxes, text, or avatars—either horizontally or vertically. It exposes ergonomic props to control behavior and presentation: reverse toggles direction, vertical switches axis, fadeEdges fades the edges (`linear`, `ellipse`, `rect`) with configurable per‑axis size, as a CSS mask or painted in a color with fadeEdgeColor, pauseOnHover halts motion on hover and on keyboard focus, and duration/gap/repeat fine‑tune speed, spacing (`theme.spacing` keys, numbers or any CSS value), and loop continuity. Two 3D variants extend it: `isometric` lays the scroll on a plane tilted in 3D space (adjustable `tilt`, `rotate`, `skew`, `perspective`), and `circle` distributes the items around a rotating 3D ellipse ring (a carousel, with adjustable `radius`, `tilt` and `perspective`). The component is a drop‑in superset of the built‑in `@mantine/core` Marquee.

### Key features

- Seamless loop of any React content, horizontal or vertical, with `orientation` accepted as in core
- Fade edges in three shapes (`linear`, `ellipse`, `rect`), as a background‑independent CSS mask or painted in any theme or CSS color
- `pauseOnHover` that also pauses on keyboard focus, in pure CSS
- Responsive `gap` and `vertical`, with `gap` on `theme.spacing` like core
- `isometric` and `circle` 3D variants
- Styles API with core's `root`, `content` and `group` selectors, plus `attributes`
- Stops for `prefers-reduced-motion: reduce`

The component fits neatly into layouts with explicit width/height and Mantine spacing props, and ships with dedicated stylesheets, including an optional @layer import for clean, scoped CSS integration. Example demos show simple colored boxes, mirrored horizontal tracks, stacked vertical tracks, and testimonial cards with avatars and ratings—all demonstrating how arbitrary React content can be animated into a polished marquee without custom animation code.

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-marquee/) → [More Mantine Components](https://mantine-extensions.vercel.app/)


## Video tutorial

[![Add a scrolling logo strip to your page | Mantine Extensions Tutorial 14](https://i.ytimg.com/vi/q2EPWOfFQ_Q/maxresdefault.jpg)](https://www.youtube.com/watch?v=q2EPWOfFQ_Q)

**Add a scrolling logo strip to your page** (2:13): install Marquee, wrap a row of logos in it, set its pace with duration and its space with gap, soften both ends with fadeEdges, stop it under the pointer and on keyboard focus with pauseOnHover, turn it vertical for two columns of reviews with one in reverse, and lay it on a tilted plane or a ring. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Installation

```sh
npm install @gfazioli/mantine-marquee
```
or 

```sh
yarn add @gfazioli/mantine-marquee
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-marquee/styles.css';
```

## Usage

```tsx
import { Marquee } from '@gfazioli/mantine-marquee';

function Demo() {
  function BoxComponent({ children, ...props }: { children: ReactNode; [key: string]: any }) {
    return (
      <Box {...props} p="md" w="200px" c="white" style={{ borderRadius: '8px' }}>
        {children}
      </Box>
    );
  }

  return (
    <Marquee {...props} w={560} h={300}>
      <BoxComponent bg="red">Hello World #1</BoxComponent>
      <BoxComponent bg="cyan">Hope you like it #2</BoxComponent>
      <BoxComponent bg="blue">Have a nice day #3</BoxComponent>
      <BoxComponent bg="lime">Goodbye #4</BoxComponent>
    </Marquee>
  );
}
```
## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
