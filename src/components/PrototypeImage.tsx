import type { ComponentPropsWithoutRef } from 'react';

type ImageProps = ComponentPropsWithoutRef<'img'> & {
  alt: string;
  fill?: boolean;
  priority?: boolean;
};

export default function PrototypeImage({ fill, priority, loading, style, ...props }: ImageProps) {
  return (
    <img
      {...props}
      loading={priority ? 'eager' : loading ?? 'lazy'}
      fetchPriority={priority ? 'high' : props.fetchPriority}
      style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...style } : style}
    />
  );
}
