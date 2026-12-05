import type { FileDropEvent } from 'file-drop-element';
import type SnackBarElement from 'shared/custom-els/snack-bar';
import type { SnackOptions } from 'shared/custom-els/snack-bar';

import { h, Component } from 'preact';
import { get, set } from 'idb-keyval';
import type { EditorSession } from 'client/lazy-app/Compress';

import { linkRef } from 'shared/prerendered-app/util';
import * as style from './style.css';
import 'add-css:./style.css';
import 'file-drop-element';
import 'shared/custom-els/snack-bar';
import Intro from 'shared/prerendered-app/Intro';
import 'shared/custom-els/loading-spinner';

const ROUTE_EDITOR = '/editor';

const compressPromise = import('client/lazy-app/Compress');
const swBridgePromise = import('client/lazy-app/sw-bridge');

function back() {
  window.history.back();
}

interface Props {}

interface State {
  awaitingShareTarget: boolean;
  awaitingRestore: boolean;
  session?: EditorSession;
  file?: File;
  isEditorOpen: Boolean;
  Compress?: typeof import('client/lazy-app/Compress').default;
}

export default class App extends Component<Props, State> {
  state: State = {
    awaitingShareTarget: new URL(location.href).searchParams.has(
      'share-target',
    ),
    awaitingRestore: location.pathname === ROUTE_EDITOR && !new URL(location.href).searchParams.has('share-target'),
    isEditorOpen: location.pathname === ROUTE_EDITOR,
    file: undefined,
    Compress: undefined,
  };

  snackbar?: SnackBarElement;

  constructor() {
    super();

    compressPromise
      .then((module) => {
        this.setState({ Compress: module.default });
      })
      .catch(() => {
        this.showSnack('Failed to load app');
      });

    swBridgePromise.then(async ({ offliner, getSharedImage }) => {
      offliner(this.showSnack);
      if (!this.state.awaitingShareTarget) return;
      const file = await getSharedImage();
      // Remove the ?share-target from the URL
      history.replaceState('', '', '/');
      this.openEditor();
      this.setState({ file, awaitingShareTarget: false });
    });

    // Since iOS 10, Apple tries to prevent disabling pinch-zoom. This is great in theory, but
    // really breaks things on Squoosh, as you can easily end up zooming the UI when you mean to
    // zoom the image. Once you've done this, it's really difficult to undo. Anyway, this seems to
    // prevent it.
    document.body.addEventListener('gesturestart', (event: any) => {
      event.preventDefault();
    });

    window.addEventListener('popstate', this.onPopState);
    this.restoreEditorSession();
  }


  private sessionWriteFailed = false;

  private restoreEditorSession = async () => {
    if (!this.state.awaitingRestore) return;
    try {
      const session = await get<EditorSession>('active-editor');
      if (this.state.file) return;
      if (session?.file) {
        this.setState({ file: session.file, session, isEditorOpen: true });
      } else {
        history.replaceState(null, '', '/');
        this.setState({ isEditorOpen: false });
      }
    } catch {
      history.replaceState(null, '', '/');
      this.setState({ isEditorOpen: false });
      this.showSnack('The previous image could not be reopened.');
    } finally {
      this.setState({ awaitingRestore: false });
    }
  };

  private onSessionChange = (session: EditorSession) => {
    set('active-editor', session).then(() => {
      this.sessionWriteFailed = false;
    }).catch(() => {
      if (this.sessionWriteFailed) return;
      this.sessionWriteFailed = true;
      this.showSnack('This edit could not be kept for reload. You can still download the result.');
    });
  };

  private onFileDrop = ({ files }: FileDropEvent) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    this.openEditor();
    this.setState({ file, session: undefined });
  };

  private onIntroPickFile = (file: File) => {
    this.openEditor();
    this.setState({ file, session: undefined });
  };

  private showSnack = (
    message: string,
    options: SnackOptions = {},
  ): Promise<string> => {
    if (!this.snackbar) throw Error('Snackbar missing');
    return this.snackbar.showSnackbar(message, options);
  };

  private onPopState = () => {
    this.setState({ isEditorOpen: location.pathname === ROUTE_EDITOR });
  };

  private openEditor = () => {
    if (this.state.isEditorOpen) return;
    // Change path, but preserve query string.
    const editorURL = new URL(location.href);
    editorURL.pathname = ROUTE_EDITOR;
    history.pushState(null, '', editorURL.href);
    this.setState({ isEditorOpen: true });
  };

  render(
    {}: Props,
    { file, isEditorOpen, Compress, awaitingShareTarget, awaitingRestore, session }: State,
  ) {
    const showSpinner = awaitingShareTarget || awaitingRestore || (isEditorOpen && !Compress);

    return (
      <div class={style.app}>
        <file-drop onfiledrop={this.onFileDrop} class={style.drop}>
          {showSpinner ? (
            <loading-spinner class={style.appLoader} />
          ) : isEditorOpen ? (
            Compress && (
              <Compress file={file!} showSnack={this.showSnack} onBack={back} onFile={this.onIntroPickFile} session={session} onSessionChange={this.onSessionChange} />
            )
          ) : (
            <Intro onFile={this.onIntroPickFile} showSnack={this.showSnack} />
          )}
          <snack-bar ref={linkRef(this, 'snackbar')} />
        </file-drop>
      </div>
    );
  }
}
