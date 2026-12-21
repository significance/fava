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

## Typing lessons

**Replay 2027** follows the studio through 12 groups of transactions. **The
Contessa’s thalers** follows a gift of three fictional Etruscan Thalers (ETH),
the sale of one, filing the accounts and paying tax.

Each card has a complete, balanced snapshot. The editor reveals the entries as
the lesson plays. Pause and choose any report to inspect that card’s figures,
even while a transaction is still being typed. Resume returns to the same point
in the editor. The year groups jobs in file order. The figures are illustrative.

The launcher builds snapshots in a temporary directory from the bundled examples
only. It never appends the gift to the studio ledger. To add a lesson, supply
ordered card data and complete sources in `lessons`, register its key in
`install` and add its title to `tours` in the player.

## Check the figures

At the end of 2027, compare £16,818 profit with £22,165 at the bank and £3,382
of corporation tax still owed. The opening bank balance was £4,500.

On the sixth card of **The Contessa’s thalers**, choose **Hide** and open
Holdings. The two remaining coins cost £4,000 and are worth £4,800. Choose
**Resume** to continue. At the party, the bank holds £21,183, the tax balance is
zero and income for 2028 totals £6,400 from the gift and realised gain.
