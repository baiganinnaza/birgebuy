import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

// Apple-style emoji rendered as images — consistent across all platforms.
// Source: iamcal/emoji-data (img-apple-160).
// TODO: for production, replace with a licensed emoji set (Apple emoji © Apple Inc.)

const MAP: Record<string, string> = {
  wave:      '1f44b',
  cart:      '1f6d2',
  moneybag:  '1f4b0',
  lock:      '1f512',
  lockKey:   '1f510',
  party:     '1f389',
  antenna:   '1f4e1',
  shield:    '1f6e1',
  handshake: '1f91d',
  sparkles:  '2728',
  check:     '2705',
  flagKZ:    '1f1f0-1f1ff',
  pin:       '1f4cd',
  bookmark:  '1f516',
  star:      '2b50',
  bags:      '1f6cd-fe0f',
  clock:     '1f550',
  refresh:   '1f504',
  hourglass: '23f3',
  confetti:  '1f38a',
  purpleHeart: '1f49c',
  stopwatch: '23f1-fe0f',
  people:    '1f465',
  phone:     '1f4f1',
  dress:     '1f457',
  house:     '1f3e0',
  lipstick:  '1f484',
  soccer:    '26bd-fe0f',
  teddy:     '1f9f8',
  car:       '1f697',
  books:     '1f4da',
};

const BASE = 'https://cdn.jsdelivr.net/gh/iamcal/emoji-data@master/img-apple-160';

// Convert a Unicode emoji character to iamcal codepoint string (e.g. "1f4f1" or "1f6cd-fe0f")
function charToCode(emoji: string): string {
  const codes: string[] = [];
  for (const char of emoji) {
    const cp = char.codePointAt(0)!;
    if (cp === 0xfe0f) continue; // skip text variation selector — most CDN files don't use it
    codes.push(cp.toString(16));
  }
  return codes.join('-');
}

export function Emoji({
  name,
  size = 22,
  style,
}: {
  name: string;
  size?: number;
  style?: StyleProp<ImageStyle>;
}) {
  // Accept: a MAP key ("cart"), a raw codepoint string ("1f6d2"), or a Unicode emoji char ("🛒")
  let code: string;
  if (name in MAP) {
    code = MAP[name];
  } else if (/^[0-9a-f]/i.test(name) && !name.includes(' ')) {
    // Looks like a raw hex codepoint string
    code = name;
  } else {
    // Treat as a Unicode emoji character
    code = charToCode(name);
  }

  return (
    <Image
      source={{ uri: `${BASE}/${code}.png` }}
      style={[{ width: size, height: size }, style]}
    />
  );
}
