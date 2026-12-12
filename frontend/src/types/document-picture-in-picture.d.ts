interface Window {
  readonly documentPictureInPicture?: {
    requestWindow(options?: {
      width: number;
      height: number;
      preferInitialWindowPlacement?: boolean;
    }): Promise<Window>;
  };
}
