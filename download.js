// Descarga un Blob: con la capacidad de Claude si la página corre allí, o con un enlace normal fuera.
export const downloader = window.claude?.use
  ? window.claude.use('downloads')
  : Promise.resolve({ save: async ({ filename, data }) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } });
