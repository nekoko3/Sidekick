interface Window {
  readonly documentPictureInPicture?: {
    requestWindow(options?: { width: number; height: number }): Promise<Window>;
  };
}
