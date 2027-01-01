import React, { useMemo } from 'react';
import { BlockVariant } from '../types/studio';
import { createBlockFromVariant } from '../data/catalog';
import { BlockRenderer } from './BlockRenderer';

interface BlockMiniPreviewProps {
  variant: BlockVariant;
  compact?: boolean;
}

export const BlockMiniPreview: React.FC<BlockMiniPreviewProps> = ({ variant, compact = false }) => {
  const sampleBlock = useMemo(() => createBlockFromVariant(variant), [variant]);
  const scale = compact ? 0.25 : 0.31;
  const heightClass = compact ? 'h-24' : 'h-36';

  return (
    <div
      className={`relative w-full ${heightClass} rounded border border-light-outline-variant bg-white overflow-hidden select-none pointer-events-none`}
    >
      <div
        className="absolute top-0 left-0 origin-top-left preview-mode"
        style={{
          width: '960px',
          transform: `scale(${scale})`,
        }}
      >
        <BlockRenderer
          block={sampleBlock}
          index={0}
          total={1}
          viewport="desktop"
          previewMode={true}
          isSelected={false}
          onSelect={() => {}}
          onMove={() => {}}
          onRemove={() => {}}
          onSaveUserBlock={() => {}}
          onUpdateData={() => {}}
          onOpenMedia={() => {}}
        />
      </div>
    </div>
  );
};
