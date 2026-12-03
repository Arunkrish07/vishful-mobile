/**
 * App-wide Plus Jakarta Sans.
 *
 * Design tokens call for Plus Jakarta Sans everywhere. React Native has no
 * "global font", so we:
 *   1) expose the per-weight font map for `useFonts` (loaded once in App.tsx), and
 *   2) patch Text / TextInput so any text WITHOUT an explicit fontFamily inherits
 *      the Jakarta face that matches its fontWeight.
 *
 * The injected fontFamily is placed FIRST in the style array, so a component that
 * sets its own fontFamily (e.g. @expo/vector-icons glyphs) still wins — icons are
 * never overridden. Fonts that aren't loaded yet fall back to the system face;
 * useFonts() flips state when they load, which re-renders the tree and swaps them in.
 */
import React from 'react';
import { Text, TextInput, StyleSheet } from 'react-native';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

export const PLUS_JAKARTA_FONTS = {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
};

const FAMILY_FOR_WEIGHT: Record<string, string> = {
  '100': 'PlusJakartaSans_400Regular',
  '200': 'PlusJakartaSans_400Regular',
  '300': 'PlusJakartaSans_400Regular',
  '400': 'PlusJakartaSans_400Regular',
  normal: 'PlusJakartaSans_400Regular',
  '500': 'PlusJakartaSans_500Medium',
  '600': 'PlusJakartaSans_600SemiBold',
  '700': 'PlusJakartaSans_700Bold',
  bold: 'PlusJakartaSans_700Bold',
  '800': 'PlusJakartaSans_800ExtraBold',
  '900': 'PlusJakartaSans_800ExtraBold',
};

function familyForWeight(weight?: any): string {
  return FAMILY_FOR_WEIGHT[String(weight ?? '400')] || 'PlusJakartaSans_400Regular';
}

let patched = false;

/** Monkey-patch Text/TextInput render once so unstyled text gets the Jakarta face. */
export function applyGlobalFont(): void {
  if (patched) return;
  patched = true;
  for (const Comp of [Text, TextInput] as any[]) {
    const orig = Comp.render;
    if (typeof orig !== 'function') continue;
    Comp.render = function patchedRender(...args: any[]) {
      const origin = orig.apply(this, args);
      if (!origin || !origin.props) return origin;
      const flat = StyleSheet.flatten(origin.props.style) || {};
      // Icon fonts and any explicit fontFamily keep their own face.
      if (flat.fontFamily) return origin;
      const family = familyForWeight(flat.fontWeight);
      return React.cloneElement(origin, {
        style: [{ fontFamily: family }, origin.props.style],
      });
    };
  }
}
