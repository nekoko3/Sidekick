interface Window {
  readonly documentPictureInPicture?: {
    readonly window: Window | null;
    requestWindow(options?: {
      width: number;
      height: number;
      preferInitialWindowPlacement?: boolean;
    }): Promise<Window>;
  };
}
