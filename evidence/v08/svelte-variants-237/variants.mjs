export const orderVariants = [
  {id: "compact", label: "緊湊列", markup: String.raw`
  {#if filtered.length}
    <table class="order-table">
      <thead><tr><th scope="col">訂單 / 客戶</th><th scope="col">配送日期</th><th scope="col">付款</th><th scope="col">金額</th></tr></thead>
      <tbody>
        {#each filtered as order (order.id)}
          <tr>
            <td><button class="order-choice table-choice" class:chosen={selectedId === order.id} aria-pressed={selectedId === order.id} on:click={() => selectOrder(order.id)}>
              <span class="order-id">{order.id}</span><strong>{order.customer}</strong>
              <span class="item-line">{order.items.map(item => item.name + ' × ' + item.quantity).join('、')}</span>
            </button></td>
            <td>{order.date}</td>
            <td><span class:paid={order.paid} class="payment">{#if order.paid}已付款{:else}待付款{/if}</span></td>
            <td class="amount">{money(order.total)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {:else}
    <p class="empty">沒有符合的訂單</p>
  {/if}
`}
,  {id: "summary", label: "摘要與詳情", markup: String.raw`
  {#if filtered.length}
    <div class="summary-grid">
      <ul class="summary-list">
        {#each filtered as order (order.id)}
          <li><button class="order-choice summary-choice" class:chosen={selectedId === order.id} aria-pressed={selectedId === order.id} on:click={() => selectOrder(order.id)}>
            <span class="order-id">{order.id}</span><strong>{order.customer}</strong><span class="order-date">{order.date}</span>
            <span class:paid={order.paid} class="payment">{#if order.paid}已付款{:else}待付款{/if}</span>
            <span class="amount">{money(order.total)}</span>
          </button></li>
        {/each}
      </ul>
      {#if selected}
        <article class="order-detail" aria-label="已選訂單">
          <div class="detail-topline"><span class="order-id">{selected.id}</span><span class:paid={selected.paid} class="payment">{#if selected.paid}已付款{:else}待付款{/if}</span></div>
          <h2 class="detail-customer">{selected.customer}</h2>
          <dl class="detail-facts"><dt>配送日期</dt><dd>{selected.date}</dd><dt>合計</dt><dd class="amount">{money(selected.total)}</dd></dl>
          <ul class="detail-items">{#each selected.items as item}<li><span>{item.name}</span><span>× {item.quantity}</span></li>{/each}</ul>
        </article>
      {/if}
    </div>
  {:else}
    <p class="empty">沒有符合的訂單</p>
  {/if}
`}
];

export const noteVariants = [
  {id: "inline", label: "並排備註", markup: String.raw`
  {#if selected}
    <form class="notes-inline" on:submit|preventDefault={saveNote}>
      <div class="notes-heading"><h2>{selected.id} 的備註</h2><output id="note-state" aria-live="polite">{dirty ? '未儲存' : '已儲存'}</output></div>
      <label class="sr-only" for="order-note">訂單備註</label>
      <textarea id="order-note" rows="3" bind:value={notes[selectedId]}></textarea>
      <div class="note-actions"><button type="button" on:click={revertNote} disabled={!dirty}>還原</button><button class="primary" type="submit" disabled={!dirty}>儲存備註</button></div>
    </form>
  {/if}
`}
,  {id: "expanded", label: "完整備註", markup: String.raw`
  {#if selected}
    <form class="notes-expanded" on:submit|preventDefault={saveNote}>
      <div class="notes-heading"><h2>{selected.id} 的備註</h2><output id="note-state" aria-live="polite">{dirty ? '未儲存' : '已儲存'}</output></div>
      <div class="note-editor"><label class="sr-only" for="order-note">訂單備註</label><textarea id="order-note" rows="7" bind:value={notes[selectedId]}></textarea></div>
      <div class="note-actions"><button type="button" on:click={revertNote} disabled={!dirty}>還原</button><button class="primary" type="submit" disabled={!dirty}>儲存備註</button></div>
    </form>
  {/if}
`}
];
