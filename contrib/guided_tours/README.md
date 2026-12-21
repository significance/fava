# Guided tours with El Tempo Xe Danaro Fresco Painting Ltd

Follow a fictional Venetian studio through a year of commissions, expenses and
unpaid invoices. The figures and tax assumptions are for teaching only.

From the repository root, run the following commands.

```sh
make dev
make
uv run python contrib/guided_tours/tours.py
```

Visit http://localhost:5000/ and expand **Guided tours** below Help or open the
Help page. **Tour the reports** follows a fictional studio through 16 stops,
from recognising revenue to checking the source.

Choose **Start** to play. **Pause** keeps the card visible. **Hide** pauses and
folds it away so you can explore the practice reports. **Show** brings the card
back while playback remains paused. **Resume** returns to the current stop.
**Close** discards the practice window. With reduced motion, advance using
**Next**.

The optional launcher mounts a separate GET-only Fava application under
`/_practice/`. It uses the included fictional studio ledger. To offer tours
alongside other ledgers, call `install(app)` on a Fava app before serving. The
original page stays mounted behind the dialog.
