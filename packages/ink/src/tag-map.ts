/**
 * Maps HTML string tags to Ink component equivalents.
 *
 * Ink's intrinsic element types are 'ink-box' and 'ink-text'.
 * We map common HTML tags to these, translating props where possible.
 */

import { Box, Text } from 'ink';
import type { ComponentType } from 'react';

type TagMapping = {
  component: ComponentType<any>;
  /** Transform HTML-style props to Ink-style props */
  mapProps?: (props: Record<string, any>) => Record<string, any>;
  /** Whether children should be wrapped in <Text> */
  textContent?: boolean;
};

const identity = (props: Record<string, any>) => props;

const boxProps = (props: Record<string, any>): Record<string, any> => {
  const mapped: Record<string, any> = {};
  // Map common CSS-like props to Ink's flexbox props
  if (props.style) {
    const s = props.style;
    if (s.flexDirection || s.direction) mapped.flexDirection = s.flexDirection || s.direction;
    if (s.padding != null) mapped.padding = typeof s.padding === 'number' ? s.padding : 1;
    if (s.paddingX != null) mapped.paddingX = s.paddingX;
    if (s.paddingY != null) mapped.paddingY = s.paddingY;
    if (s.margin != null) mapped.margin = typeof s.margin === 'number' ? s.margin : 0;
    if (s.width != null) mapped.width = s.width;
    if (s.height != null) mapped.height = s.height;
    if (s.borderStyle) mapped.borderStyle = s.borderStyle;
    if (s.borderColor) mapped.borderColor = s.borderColor;
  }
  return mapped;
};

const textProps = (props: Record<string, any>): Record<string, any> => {
  const mapped: Record<string, any> = {};
  if (props.style) {
    const s = props.style;
    if (s.color) mapped.color = s.color;
    if (s.fontWeight === 'bold' || s.bold) mapped.bold = true;
    if (s.fontStyle === 'italic' || s.italic) mapped.italic = true;
    if (s.textDecoration === 'underline' || s.underline) mapped.underline = true;
    if (s.textDecoration === 'line-through' || s.strikethrough) mapped.strikethrough = true;
    if (s.backgroundColor) mapped.backgroundColor = s.backgroundColor;
    if (s.dimColor) mapped.dimColor = true;
  }
  return mapped;
};

export const TAG_MAP: Record<string, TagMapping> = {
  // Block-level → Box
  'div':     { component: Box, mapProps: boxProps },
  'section': { component: Box, mapProps: boxProps },
  'article': { component: Box, mapProps: boxProps },
  'main':    { component: Box, mapProps: boxProps },
  'header':  { component: Box, mapProps: boxProps },
  'footer':  { component: Box, mapProps: boxProps },
  'nav':     { component: Box, mapProps: boxProps },
  'aside':   { component: Box, mapProps: boxProps },
  'form':    { component: Box, mapProps: boxProps },
  'ul':      { component: Box, mapProps: (p) => ({ ...boxProps(p), flexDirection: 'column' }) },
  'ol':      { component: Box, mapProps: (p) => ({ ...boxProps(p), flexDirection: 'column' }) },
  'li':      { component: Box, mapProps: boxProps },

  // Inline/text → Text
  'span':   { component: Text, mapProps: textProps, textContent: true },
  'p':      { component: Text, mapProps: textProps, textContent: true },
  'strong': { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },
  'em':     { component: Text, mapProps: (p) => ({ ...textProps(p), italic: true }), textContent: true },
  'b':      { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },
  'i':      { component: Text, mapProps: (p) => ({ ...textProps(p), italic: true }), textContent: true },
  'u':      { component: Text, mapProps: (p) => ({ ...textProps(p), underline: true }), textContent: true },
  'code':   { component: Text, mapProps: (p) => ({ ...textProps(p), backgroundColor: '#333' }), textContent: true },

  // Headings → bold Text
  'h1': { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },
  'h2': { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },
  'h3': { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },
  'h4': { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },
  'h5': { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },
  'h6': { component: Text, mapProps: (p) => ({ ...textProps(p), bold: true }), textContent: true },

  // Interactive (best-effort mapping)
  'button': { component: Box, mapProps: (p) => ({ ...boxProps(p), borderStyle: 'round' }) },
  'a':      { component: Text, mapProps: (p) => ({ ...textProps(p), underline: true, color: 'cyan' }), textContent: true },
};

/** Default fallback for unknown tags */
export const DEFAULT_TAG: TagMapping = { component: Box, mapProps: identity };
