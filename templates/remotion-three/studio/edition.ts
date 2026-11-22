export type Caption = {
  startFrame: number;
  endFrame: number;
  text: string;
};

export type SearchVisual = {
  kind: 'binary-search';
  values: number[];
  first: number;
  last: number;
  probe: number;
  found: boolean;
};

export type Scene = {
  id: string;
  title: string;
  detail: string;
  narration: string;
  durationInFrames: number;
  captions: Caption[];
  audio?: string;
  visual: SearchVisual | {kind: 'text'};
};

export type Edition = {
  schemaVersion: 1;
  episode: string;
  revision: string;
  format: 'landscape' | 'portrait';
  language: 'en' | 'bn';
  timing: 'draft' | 'measured';
  captionMode: 'sidecar' | 'burned' | 'none';
  title: string;
  description: string;
  scenes: Scene[];
};

export type EditionProps = {edition: Edition};
