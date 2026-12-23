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

## Deploy with a Render Blueprint

The root `render.yaml` defines a free Python web service on the `main` branch.
Push it to GitHub, then select **New > Blueprint** in the Render dashboard and
connect this repository. Review the proposed resources before deploying.

If you already have the `diamond-derby-baseball` service, choose to adopt the
existing service when configuring the Blueprint; otherwise Render may create a
second service. Render provides the port automatically. This prototype stores
game state in the browser; it does not persist scores.
