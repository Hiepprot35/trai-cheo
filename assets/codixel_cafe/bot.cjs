// Máy chơi thử: rảnh tay thì bấm khách chờ lâu nhất, có tiền thì mua.
module.exports = function play(sim) {
  const o = sim.owner;
  if (sim.tick % 10 === 0 && o.state === "idle" && !o.queue.length) {
    const next = sim.people.filter((g) => (g.state === "wait" || g.state === "ordered") && g.claimed !== "waiter").sort((a, b) => a.since - b.since);
    // hai order cùng lúc thì pha cả hai rồi mới bưng
    for (const g of next.slice(0, 2)) sim.click(g.table.x + g.side * 17, g.table.y - 30);
  }
  if (sim.tablePrice() !== null) sim.buyTable();
  else sim.hire();
  if (!sim.hired && sim.bought >= 2) sim.hire();
};
