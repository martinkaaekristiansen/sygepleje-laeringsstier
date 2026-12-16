// Defer renderers and their styles; navigating away cancels a pending mount.
export function mountLazy(root, load, exportedName, options, styles = [], back = '#/') {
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
    .catch(() => {
      if (!active || !root.isConnected) return;
      root.textContent = navigator.onLine
        ? 'Aktiviteten kunne ikke indlæses. Gå tilbage, og prøv igen.'
        : 'Aktiviteten er ikke hentet til offlinebrug. Hent den fra kataloget, når du har internet.';
      const link = document.createElement('a');
      link.className = 'secondary activity-action';
      link.href = back;
      link.textContent = 'Tilbage til kataloget';
      root.append(' ', link);
    });
  return () => {
    active = false;
    links.forEach((link) => link.remove());
    return dispose?.();
  };
}
