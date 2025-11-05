// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  // Use the console to output diagnostic information (console.log) and errors (console.error)
  // This line of code will only be executed once when your extension is activated
  console.log('Congratulations, your extension "ani-cli" is now active!');

  // The command has been defined in the package.json file
  // Now provide the implementation of the command with registerCommand
  // The commandId parameter must match the command field in package.json
  const disposable = vscode.commands.registerCommand(
    "ani-cli.helloWorld",
    () => {
      // Mostra uma mensagem de informação quando o comando é executado
      vscode.window.showInformationMessage("Hello World from ani-cli!");
    }
  );

  const disposable2 = vscode.commands.registerCommand(
    "ani-cli.teucu",
    async () => {
      // Cria um novo documento com o conteúdo "teucu"
      const document = await vscode.workspace.openTextDocument({
        content: "teucu",
        language: "plaintext", // ou outra linguagem se preferir
      });

      // Abre o documento em uma nova editor
      await vscode.window.showTextDocument(document);

      vscode.window.showInformationMessage("Novo arquivo criado com teucu!");
    }
  );

  // =============================================================================
  // INTEGRAÇÃO DO VIDEO PLAYER - CÓDigo MINIFICADO ADAPTADO
  // =============================================================================

  /**
   * Classe MediaProvider - Responsável por gerenciar a reprodução de arquivos de mídia
   * Implementa o padrão Singleton para garantir apenas uma instância
   */
  class MediaProvider {
    private static instance: MediaProvider;
    private panel: vscode.WebviewPanel | undefined;
    private context: vscode.ExtensionContext;
    private currentMediaPath: string | undefined;

    constructor(context: vscode.ExtensionContext) {
      this.context = context;
    }

    /**
     * Obtém a instância única do MediaProvider (Singleton pattern)
     */
    static getInstance(context: vscode.ExtensionContext): MediaProvider {
      if (!MediaProvider.instance) {
        MediaProvider.instance = new MediaProvider(context);
      }
      return MediaProvider.instance;
    }

    /**
     * Determina o tipo de mídia com base na extensão do arquivo
     * @param filePath Caminho do arquivo
     * @returns "video", "audio" ou undefined se não suportado
     */
    private getMediaType(filePath: string): "video" | "audio" | undefined {
      const ext = require("path").extname(filePath).toLowerCase();
      const videoExtensions = [
        ".mp4",
        ".webm",
        ".ogg",
        ".mov",
        ".avi",
        ".mkv",
        ".m4v",
        ".flv",
      ];
      const audioExtensions = [".mp3", ".wav", ".ogg", ".flac", ".aac", ".m4a"];

      if (videoExtensions.includes(ext)) return "video";
      if (audioExtensions.includes(ext)) return "audio";
      return undefined;
    }

    /**
     * Obtém o tipo MIME para arquivos de vídeo
     */
    private getVideoMimeType(filePath: string): string {
      const ext = require("path").extname(filePath).toLowerCase();
      switch (ext) {
        case ".mp4":
        case ".m4v":
        default:
          return "mp4";
        case ".webm":
          return "webm";
        case ".ogg":
          return "ogg";
        case ".mov":
          return "quicktime";
        case ".avi":
          return "avi";
        case ".mkv":
          return "x-matroska";
        case ".flv":
          return "x-flv";
      }
    }

    /**
     * Obtém o tipo MIME para arquivos de áudio
     */
    private getAudioMimeType(filePath: string): string {
      const ext = require("path").extname(filePath).toLowerCase();
      switch (ext) {
        case ".mp3":
        default:
          return "mpeg";
        case ".wav":
          return "wav";
        case ".ogg":
          return "ogg";
        case ".flac":
          return "flac";
        case ".aac":
          return "aac";
        case ".m4a":
          return "mp4";
      }
    }

    /**
     * Exibe o player de mídia para o arquivo especificado
     * @param mediaPath Caminho do arquivo de mídia
     */
    async showMediaPlayer(mediaPath: string): Promise<void> {
      const mediaType = this.getMediaType(mediaPath);
      if (!mediaType) {
        vscode.window.showInformationMessage(
          "Selected file is not a supported media file"
        );
        return;
      }

      this.currentMediaPath = mediaPath;
      const fileName = require("path").basename(mediaPath);

      // Reutiliza o painel existente ou cria um novo
      if (this.panel) {
        this.panel.title = `Media Player: ${fileName}`;
        this.panel.reveal(vscode.ViewColumn.Beside);
      } else {
        this.panel = vscode.window.createWebviewPanel(
          "mediaPlayer",
          `Media Player: ${fileName}`,
          vscode.ViewColumn.Beside,
          {
            enableScripts: true,
            localResourceRoots: [
              vscode.Uri.file(require("path").dirname(mediaPath)),
              vscode.Uri.file(this.context.extensionPath),
            ],
            retainContextWhenHidden: true,
          }
        );

        // Limpa a referência quando o painel é fechado
        this.panel.onDidDispose(() => {
          this.panel = undefined;
        });
      }

      // Converte o URI para ser acessível no webview
      const mediaUri = this.panel.webview.asWebviewUri(
        vscode.Uri.file(mediaPath)
      );

      // Define o conteúdo HTML do webview
      this.panel.webview.html = this.getWebviewContent(
        mediaUri.toString(),
        mediaType,
        fileName
      );
    }

    /**
     * Gera o conteúdo HTML para o webview do player
     */
    private getWebviewContent(
      mediaUri: string,
      mediaType: "video" | "audio",
      fileName: string
    ): string {
      const isVideo = mediaType === "video";
      const mimeType = isVideo
        ? this.getVideoMimeType(fileName)
        : this.getAudioMimeType(fileName);

      return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Plyr Media Player</title>
            <link rel="stylesheet" href="https://cdn.plyr.io/3.8.3/plyr.css" />
            <style>
                /* Estilos customizados para integração com tema VSCode */
                :root {
                    --plyr-color-main: var(--vscode-button-background);
                    --plyr-video-control-color: #ffffff;
                }
                body {
                    margin: 0;
                    padding: 0;
                    background-color: var(--vscode-editor-background);
                    color: var(--vscode-editor-foreground);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100vh;
                }
                .container {
                    width: 100%;
                    height: 100%;
                    max-width: 1200px;
                    padding: 20px;
                    box-sizing: border-box;
                }
                .media-wrapper {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #000;
                }
                .plyr {
                    width: 100%;
                    height: 100%;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="media-wrapper">
                    ${
                      isVideo
                        ? `<video id="player" playsinline controls crossorigin="anonymous">
                             <source src="${mediaUri}" type="video/${mimeType}" />
                           </video>`
                        : `<audio id="player" controls crossorigin="anonymous">
                             <source src="${mediaUri}" type="audio/${mimeType}" />
                           </audio>`
                    }
                </div>
            </div>
            <script src="https://cdn.plyr.io/3.8.3/plyr.polyfilled.js"></script>
            <script>
                // Inicializa o player Plyr com autoplay habilitado
                const player = new Plyr('#player', {
                    autoplay: true,
                    volume: 1,
                    muted: false,
                    controls: [
                        'play-large', 'play', 'progress', 'current-time', 
                        'duration', 'mute', 'volume', 'fullscreen'
                    ],
                    keyboard: { focused: true, global: true }
                });

                player.on('ready', () => {
                    console.log('Player inicializado com sucesso');
                });
            </script>
        </body>
        </html>
      `;
    }
  }

  /**
   * Comando para reproduzir mídia - Versão integrada
   * Abre um seletor de arquivos e reproduz a mídia selecionada
   */
  const playMediaCommand = vscode.commands.registerCommand(
    "ani-cli.playMedia",
    async () => {
      const mediaProvider = MediaProvider.getInstance(context);

      // Abre diálogo para selecionar arquivo de mídia
      const fileUri = await vscode.window.showOpenDialog({
        canSelectFiles: true,
        canSelectFolders: false,
        canSelectMany: false,
        filters: {
          "Media Files": [
            "mp4",
            "mp3",
            "webm",
            "ogg",
            "wav",
            "mov",
            "avi",
            "mkv",
          ],
          "Video Files": ["mp4", "webm", "ogg", "mov", "avi", "mkv"],
          "Audio Files": ["mp3", "wav", "ogg", "flac", "aac"],
        },
        title: "Select Media File to Play",
      });

      if (fileUri && fileUri.length > 0) {
        await mediaProvider.showMediaPlayer(fileUri[0].fsPath);
      }
    }
  );

  /**
   * Comando para reproduzir vídeo específico
   * Versão que abre um arquivo pré-definido
   */
  const videoPlayer = vscode.commands.registerCommand(
    "ani-cli.player",
    async () => {
      const mediaProvider = MediaProvider.getInstance(context);
      const videoUri = vscode.Uri.file(
        "/home/lucas/REPOS/first-extension/test2.mp4"
      );

      try {
        // Usa nossa implementação integrada em vez de comando externo
        await mediaProvider.showMediaPlayer(videoUri.fsPath);
      } catch (error) {
        vscode.window.showErrorMessage(`Erro ao reproduzir vídeo: ${error}`);
      }
    }
  );

  /**
   * Watcher para abrir automaticamente arquivos de mídia quando focados
   */
  const mediaFileWatcher = vscode.workspace.createFileSystemWatcher(
    "**/*.{mp4,mp3,webm,ogg,wav,mov,avi,mkv,flac,aac,m4v,flv,m4a}"
  );

  mediaFileWatcher.onDidChange((uri) => {
    vscode.window.showInformationMessage(
      `Media file changed: ${require("path").basename(uri.fsPath)}`
    );
  });

  // Registra todos os comandos e subscriptions
  context.subscriptions.push(
    disposable, // Comando helloWorld
    disposable2, // Comando teucu
    playMediaCommand, // Comando playMedia com seletor
    videoPlayer, // Comando player com arquivo específico
    mediaFileWatcher // Watcher de arquivos de mídia
  );
}

// This method is called when your extension is deactivated
export function deactivate() {
  // Limpeza quando a extensão é desativada
  console.log('Extension "ani-cli" has been deactivated');
}
