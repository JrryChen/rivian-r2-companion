/** Original project-authored sample notes. Each id is a stable citation anchor. */
export interface Note {
  readonly id: string
  readonly version: number
  readonly section: string
  readonly title: string
  readonly body: string
}

export const sampleVersion = 1

export const notes: readonly Note[] = [
  {
    id: 'appearance',
    section: 'Appearance',
    title: 'Light and dark themes',
    body: 'The appearance control switches the companion between a light theme and a dark theme. This setting changes the colors of the companion on your screen.',
  },
  {
    id: 'privacy',
    section: 'Privacy',
    title: 'Where your question goes',
    body: 'Your search terms stay on your device. The browser processes what you type locally. Enabling semantic search downloads public model files without sending your questions to the model host.',
  },
  {
    id: 'keyword',
    section: 'Search',
    title: 'Searching with keywords',
    body: 'Keyword search looks for matching words in the sample notes. It works before the embedding model is ready and stays available if a download fails. Try a specific word from the library.',
  },
  {
    id: 'model',
    section: 'Search',
    title: 'Downloading semantic search',
    body: 'Enable semantic search to download an embedding model. It compares the meaning of your question with the notes, so different wording can lead to the same topic. The browser can reuse cached model files on later visits.',
  },
  {
    id: 'citations',
    section: 'Sources',
    title: 'Checking a citation',
    body: 'Follow the source link on a search result to read the original sample note. The note title and section identify the exact passage behind the result.',
  },
  {
    id: 'library',
    section: 'Sources',
    title: 'What the sample library covers',
    body: 'This library contains project-authored notes about using the companion. For vehicle procedures, consult the official Rivian R2 Owner’s Guide for your vehicle and software version.',
  },
].map(note => ({ ...note, version: sampleVersion }))
