import type { ComponentProps } from 'astro/types';
import type { ComponentAnnotations, StoryAnnotations, WebRenderer } from 'storybook/internal/types';

// The constraint Astro puts on ComponentProps.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AstroComponent = (args: any) => any;

/** Story types that take their args from an .astro component's Props. */
export type Meta<T extends AstroComponent> = ComponentAnnotations<WebRenderer, ComponentProps<T>>;
export type StoryObj<T extends AstroComponent> = StoryAnnotations<
  WebRenderer,
  ComponentProps<T>,
  Partial<ComponentProps<T>>
>;
