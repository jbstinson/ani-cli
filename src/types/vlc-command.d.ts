declare module 'vlc-command' {
  function vlcCommand(): Promise<string>;
  export = vlcCommand;
}
