// Defer renderers and their styles; navigating away cancels a pending mount.
export function mountLazy(root, load, exportedName, options, styles = []) {
  let active = true,
    dispose;
  const links = styles.map((href) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    return link;
  });
  const ready = links.map(
    (link) =>
      new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => reject(Error('En typografifil kunne ikke indlæses.'));
        document.head.append(link);
      }),
  );
  root.textContent = 'Indlæser aktiviteten …';
  Promise.all([load(), ...ready])
    .then(([module]) => {
      if (active && root.isConnected) dispose = module[exportedName](root, options);
    })
    .catch((error) => {
      if (active && root.isConnected)
        root.textContent = 'Aktiviteten kunne ikke indlæses. Genindlæs siden. ' + error.message;
    });
  return () => {
    active = false;
    dispose?.();
    links.forEach((link) => link.remove());
  };
}
