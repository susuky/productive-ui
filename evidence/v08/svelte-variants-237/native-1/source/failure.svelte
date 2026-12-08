<script>
import {writable as __puiSvelteWritable} from 'svelte/store';
import {onMount as __puiSvelteOnMount} from 'svelte';
const __puiSvelteVariant = __puiSvelteWritable(null);
__puiSvelteOnMount(() => {
  const preview = event => {
    if (event.detail?.elementId === "orders-view") {
      __puiSvelteVariant.set(event.detail.variantId);
    }
  };
  window.addEventListener("pui:svelte-preview", preview);
  return () => window.removeEventListener("pui:svelte-preview", preview);
});

  const orders = [
    {id: 'S-1048', customer: '林佩蓉・台北巷口共讀書店與社區文化合作社', date: '2026-12-09', paid: true, total: 2640, items: [{name: '秋山手作杯・霧白', quantity: 4}, {name: '棉麻杯墊・苔綠', quantity: 4}]},
    {id: 'S-1047', customer: '陳昭宇・青木咖啡', date: '2026-12-10', paid: false, total: 1680, items: [{name: '玻璃分享壺', quantity: 2}]},
    {id: 'S-1046', customer: '林庭安・山海設計工作室', date: '2026-12-11', paid: true, total: 3280, items: [{name: '暮色木托盤・大', quantity: 2}, {name: '黃銅小匙', quantity: 4}]},
    {id: 'S-1045', customer: '吳家榕・南風選物', date: '2026-12-12', paid: false, total: 960, items: [{name: '棉麻餐巾・沙色', quantity: 6}]}
  ];
  const initialNotes = {'S-1048': '配送前請先聯絡收貨窗口。', 'S-1047': '', 'S-1046': '週五下午配送。', 'S-1045': ''};
  const persisted = JSON.parse(localStorage.getItem('songchuan-order-drafts') || '{}');
  let query = persisted.query || '';
  let selectedId = persisted.selectedId || orders[0].id;
  let notes = {...initialNotes, ...persisted.notes};
  let savedNotes = {...initialNotes, ...persisted.savedNotes};
  $: filtered = orders.filter(order => (order.id + ' ' + order.customer + ' ' + order.items.map(item => item.name).join(' ')).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  $: selected = orders.find(order => order.id === selectedId);
  $: dirty = notes[selectedId] !== savedNotes[selectedId];
  $: localStorage.setItem('songchuan-order-drafts', JSON.stringify({query, selectedId, notes, savedNotes}));
  const money = value => 'NT$ ' + value.toLocaleString('zh-TW');
  function selectOrder(id) { selectedId = id; }
  function saveNote() { savedNotes = {...savedNotes, [selectedId]: notes[selectedId]}; }
  function revertNote() { notes = {...notes, [selectedId]: savedNotes[selectedId]}; }
</script>

<svelte:head><title>訂單 · 松川商行</title></svelte:head>
<main>
  <header class="page-header">
    <div><p class="brand">松川商行</p><h1>訂單</h1></div>
    <p class="order-total">{orders.length} 筆訂單</p>
  </header>
  <div class="search-row">
    <label class="search-field"><span class="sr-only">搜尋訂單</span><input id="order-search" type="search" placeholder="搜尋訂單、客戶或商品" bind:value={query} /></label>
    <output id="result-count">{filtered.length} 筆</output>
  </div>
  <section id="orders-view" aria-label="訂單清單" tabindex="-1">
{#if $__puiSvelteVariant === "compact"}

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

{:else if $__puiSvelteVariant === "summary"}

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

{:else}

    {#if filtered.length}
      <ul class="original-orders">
        {#each filtered as order (order.id)}
          <li>
            <button class="order-choice original-choice" class:chosen={selectedId === order.id} aria-pressed={selectedId === order.id} on:click={() => selectOrder(order.id)}>
              <span class="order-id">{order.id}</span>
              <strong>{order.customer}</strong>
              <span>{order.date}</span>
              <span class:paid={order.paid} class="payment">{#if order.paid}已付款{:else}待付款{/if}</span>
              <span class="amount">{money(order.total)}</span>
              <span class="item-line">{order.items.map(item => item.name + ' × ' + item.quantity).join('、')}</span>
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="empty">沒有符合的訂單</p>
    {/if}
  
{/if}
</section>
  <section id="order-notes" aria-label="訂單備註" tabindex="-1">
    {#if selected}
      <form class="notes-original" on:submit|preventDefault={saveNote}>
        <div class="notes-heading"><h2>{selected.id} 的備註</h2><output id="note-state" aria-live="polite">{dirty ? '未儲存' : '已儲存'}</output></div>
        <label class="sr-only" for="order-note">訂單備註</label>
        <textarea id="order-note" rows="4" bind:value={notes[selectedId]}></textarea>
        <div class="note-actions"><button type="button" on:click={revertNote} disabled={!dirty}>還原</button><button class="primary" type="submit" disabled={!dirty}>儲存備註</button></div>
      </form>
    {/if}
  </section>
</main>
