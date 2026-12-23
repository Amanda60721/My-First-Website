# Diamond Derby

An original, single-player 3D batting prototype built with Flask and Three.js.
Time your swing and try to hit as many home runs as possible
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
internet connection to load Three.js from jsDelivr and sounds from SFXMint.

## Play

Select **Play ball**, then press Space or the **Swing** button as the ball
reaches the plate. No aiming is required. Three strikes make an out; a foul
with two strikes does not add another strike. Four balls reset the count.
Hits and home runs are tracked separately. The fielders are visual placeholders;
the swing result, not a fielder's position, determines the outcome.
The static fielder model is the CC0, AI-generated
[Baseball Pitcher Character](https://mint.gg/free-3d-models/baseball-pitcher-character)
by Mint. The batter and pitcher use simpler placeholder models.

Sound starts after selecting **Play ball**. Use **Sound on/off** to control
the bat and crowd sounds. The CC0, AI-generated sound effects are from SFXMint:
[bat](https://sfxmint.com/sounds/wooden-baseball-bat-hit-01),
[crowd ambience](https://sfxmint.com/sounds/stadium-crowd-03), and
[cheer](https://sfxmint.com/sounds/stadium-crowd-02).

## Deploy with a Render Blueprint

The root `render.yaml` defines a free Python web service on the `main` branch.
Push it to GitHub, then select **New > Blueprint** in the Render dashboard and
connect this repository. Review the proposed resources before deploying.

If you already have the `diamond-derby-baseball` service, choose to adopt the
existing service when configuring the Blueprint; otherwise Render may create a
second service. Render provides the port automatically. This prototype stores
game state in the browser; it does not persist scores.
