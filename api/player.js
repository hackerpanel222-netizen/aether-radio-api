export default function handler(req, res) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(`<!DOCTYPE html>
<html>
<body style="margin:0;background:#000;">
  <div id="p"></div>
  <script src="https://www.youtube.com/iframe_api"></script>
  <script>
    let player, ready = false, pendingId = null;
    function onYouTubeIframeAPIReady() {
      player = new YT.Player('p', {
        width: '240', height: '240',
        playerVars: { autoplay: 1, controls: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            ready = true;
            if (pendingId) { player.loadVideoById(pendingId); pendingId = null; }
            setInterval(() => {
              if (player && player.getCurrentTime) {
                parent.postMessage({
                  type: 'AETHER_YT_INFO',
                  cur: player.getCurrentTime() || 0,
                  dur: player.getDuration() || 0,
                  state: player.getPlayerState()
                }, '*');
              }
            }, 400);
          },
          onStateChange: (e) => {
            parent.postMessage({ type: 'AETHER_YT_INFO', state: e.data }, '*');
          }
        }
      });
    }
    window.addEventListener('message', (e) => {
      const d = e.data || {};
      if (d.cmd === 'load') {
        if (ready) player.loadVideoById(d.id);
        else pendingId = d.id;
      } else if (ready && player[d.cmd]) {
        player[d.cmd](...(d.args || []));
      }
    });
  </script>
</body>
</html>`);
}