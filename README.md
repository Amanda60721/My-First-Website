# Diamond Derby

An original, single-player 3D batting prototype built with Flask and Three.js.
Time your swing, aim at the pitch, and try to hit as many home runs as possible
before recording 10 outs. This is not a licensed MLB product.

## Run locally

Python 3.10 or newer is recommended.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000. The game requires a WebGL-enabled browser and an
internet connection to load Three.js from jsDelivr.

## Play

Select **Play ball**, then move your pointer over the strike zone to aim. Press
Space or the **Swing** button as the ball reaches the plate. On a touchscreen,
drag in the strike zone to aim and tap **Swing**. Three strikes make an out;
four balls reset the count. Hits and home runs are tracked separately.

## Deploy an existing Render web service

Connect the service to this repository and the branch containing these files.
Use a **Python web service** with:

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app`

Render provides the port automatically. Commit and push your changes, then
deploy that commit from the Render dashboard (or enable auto-deploy). This
prototype stores game state in the browser; it does not persist scores.
