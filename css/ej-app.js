(function () {
  'use strict';

  var STORAGE_KEY = 'ej_orders_v1';

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function showToast(msg) {
    var t = qs('#ejToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ejToast';
      t.className = 'ej-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tid);
    t._tid = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function readOrders() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveOrder(rec) {
    try {
      var arr = readOrders();
      arr.unshift(rec);
      if (arr.length > 50) arr = arr.slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  function makeOrderNo() {
    var r = Math.floor(1000000 + Math.random() * 8999999);
    return 'NO' + String(r);
  }

  /* Mobile Hamburger Menu */
  var burger = qs('#ejBurger');
  var mmenu = qs('#ejMmenu');
  if (burger && mmenu) {
    burger.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var open = mmenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    qsa('a, button', mmenu).forEach(function (el) {
      el.addEventListener('click', function () {
        mmenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.addEventListener('click', function (ev) {
    if (mmenu && mmenu.classList.contains('open')) {
      if (!mmenu.contains(ev.target) && ev.target !== burger && !(burger && burger.contains(ev.target))) {
        mmenu.classList.remove('open');
        if (burger) burger.setAttribute('aria-expanded', 'false');
      }
    }
    qsa('.ej-modal-mask.open').forEach(function (mask) {
      if (ev.target === mask) {
        mask.classList.remove('open');
      }
    });
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (mmenu) {
        mmenu.classList.remove('open');
        if (burger) burger.setAttribute('aria-expanded', 'false');
      }
      qsa('.ej-modal-mask.open').forEach(function (mask) {
        mask.classList.remove('open');
      });
    }
  });

  /* Modal Open/Close Triggers */
  function openModal(id) {
    var m = qs('#' + id);
    if (m) m.classList.add('open');
  }
  function closeModal(el) {
    var mask = el.closest('.ej-modal-mask');
    if (mask) mask.classList.remove('open');
  }
  qsa('[data-open-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openModal(btn.getAttribute('data-open-modal'));
    });
  });
  qsa('[data-close-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      closeModal(btn);
    });
  });

  /* Homepage Category Filter */
  var filterBtns = qsa('.ej-fbtn');
  var rows = qsa('.ej-row');
  if (filterBtns.length && rows.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-cat');
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        rows.forEach(function (row) {
          var rc = row.getAttribute('data-sku-cat');
          row.style.display = (target === 'all' || rc === target) ? '' : 'none';
        });
      });
    });
  }

  /* Order Lookup Form (Real localStorage check) */
  var lookupForm = qs('#ejLookupForm');
  if (lookupForm) {
    lookupForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ordNo = (qs('#ejLookupOrder').value || '').trim().toUpperCase();
      var email = (qs('#ejLookupEmail').value || '').trim().toLowerCase();
      var out = qs('#ejLookupRes');
      out.innerHTML = '';
      if (!ordNo) {
        out.innerHTML = '<div class="ej-err">请输入有效的订单号。</div>';
        return;
      }
      if (!validEmail(email)) {
        out.innerHTML = '<div class="ej-err">请输入格式正确的收件电子邮箱。</div>';
        return;
      }
      var list = readOrders();
      var found = null;
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].orderNo || '').toUpperCase() === ordNo && String(list[i].email || '').toLowerCase() === email) {
          found = list[i];
          break;
        }
      }
      if (!found) {
        out.innerHTML = '<div class="ej-err">未查询到匹配的订单记录，请核对订单号与下单邮箱是否一致。</div>';
        return;
      }
      out.innerHTML =
        '<div class="ej-ok">' +
        '<div><strong>订单状态：</strong>待支付</div>' +
        '<div><strong>订单编号：</strong>' + found.orderNo + '</div>' +
        '<div><strong>已选商品：</strong>' + found.productName + ' × ' + found.qty + '</div>' +
        '<div><strong>应付金额：</strong>$' + found.total + '</div>' +
        '<div><strong>收件邮箱：</strong>' + found.email + '</div>' +
        '</div>';
    });
  }

  /* After-sales Ticket Form */
  var ticketForm = qs('#ejTicketForm');
  if (ticketForm) {
    ticketForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ordNo = (qs('#ejTkOrder').value || '').trim();
      var email = (qs('#ejTkEmail').value || '').trim();
      var desc = (qs('#ejTkDesc').value || '').trim();
      var out = qs('#ejTicketRes');
      out.innerHTML = '';
      if (!ordNo) {
        out.innerHTML = '<div class="ej-err">请填写需要售后的订单号。</div>';
        return;
      }
      if (!validEmail(email)) {
        out.innerHTML = '<div class="ej-err">请填写格式正确的联系邮箱。</div>';
        return;
      }
      if (desc.length < 6) {
        out.innerHTML = '<div class="ej-err">请简要说明遇到的问题（至少6个字），方便技术核查。</div>';
        return;
      }
      var tkId = 'TK' + String(Math.floor(100000 + Math.random() * 899999));
      out.innerHTML = '<div class="ej-ok">售后工单已登记（工单号：' + tkId + '），核实结果与补换通知将发送至 ' + email + '。</div>';
      ticketForm.reset();
      showToast('售后工单已提交');
    });
  }

  /* Detail Page Checkout & Payment Modal */
  var coBox = qs('#ejCheckout');
  var cfg = window.__EJ_PAY_CFG__;
  if (coBox && cfg && cfg.networks && cfg.networks.length) {
    var unitPrice = parseFloat(coBox.getAttribute('data-price') || '0');
    var productName = coBox.getAttribute('data-name') || '';
    var isB2b = coBox.getAttribute('data-b2b') === '1';
    var qtyInput = qs('#ejQty');
    var totalEl = qs('#ejTotalVal');
    var netWrap = qs('#ejNetGrid');
    var buyBtn = qs('#ejBuyBtn');
    var emailInput = qs('#ejBuyerEmail');
    var coErr = qs('#ejCoErr');
    var selectedKey = cfg.networks[0].key;
    var timerInterval = null;

    function updateTotal() {
      var q = parseInt(qtyInput.value, 10);
      if (isNaN(q) || q < 1) q = 1;
      if (q > 99) q = 99;
      qtyInput.value = q;
      totalEl.textContent = '$' + (unitPrice * q).toFixed(2);
    }

    var btnMinus = qs('#ejQtyMinus');
    var btnPlus = qs('#ejQtyPlus');
    if (btnMinus) btnMinus.addEventListener('click', function () { qtyInput.value = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1); updateTotal(); });
    if (btnPlus) btnPlus.addEventListener('click', function () { qtyInput.value = Math.min(99, (parseInt(qtyInput.value, 10) || 1) + 1); updateTotal(); });
    if (qtyInput) qtyInput.addEventListener('input', updateTotal);

    /* Inject 4-network radio cards using static chain icon <img> */
    if (netWrap) {
      netWrap.innerHTML = '';
      cfg.networks.forEach(function (net, idx) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'ej-net-card' + (idx === 0 ? ' active' : '');
        card.setAttribute('data-net', net.key);
        card.innerHTML = '<img src="' + net.icon + '" width="30" height="30" alt="' + net.label + '" loading="lazy"><span>' + net.label + '</span>';
        card.addEventListener('click', function () {
          selectedKey = net.key;
          qsa('.ej-net-card', netWrap).forEach(function (c) { c.classList.remove('active'); });
          card.classList.add('active');
        });
        netWrap.appendChild(card);
      });
    }

    function getNet(key) {
      for (var i = 0; i < cfg.networks.length; i++) {
        if (cfg.networks[i].key === key) return cfg.networks[i];
      }
      return cfg.networks[0];
    }

    function renderPayModalNet(key) {
      var net = getNet(key);
      var addrEl = qs('#ejPayAddr');
      var qrImg = qs('#ejPayQrImg');
      var netLbl = qs('#ejPayNetLbl');
      if (addrEl) addrEl.textContent = net.address;
      if (qrImg) {
        qrImg.src = net.qr;
        qrImg.alt = net.label + ' QR';
      }
      if (netLbl) netLbl.textContent = net.label;
      qsa('.ej-pay-net-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-net') === net.key);
      });
    }

    function startCountdown(mins) {
      clearInterval(timerInterval);
      var sec = (mins || 15) * 60;
      var cdEl = qs('#ejPayCountdown');
      var tipEl = qs('#ejPayTimerTip');
      if (tipEl) tipEl.textContent = '请在规定时间内完成支付，倒计时结束后自动取消';
      function tick() {
        var m = Math.floor(sec / 60);
        var s = sec % 60;
        if (cdEl) cdEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
        if (sec <= 0) {
          clearInterval(timerInterval);
        } else {
          sec--;
        }
      }
      tick();
      timerInterval = setInterval(tick, 1000);
    }

    var payNetsWrap = qs('#ejPayModalNets');
    if (payNetsWrap) {
      payNetsWrap.innerHTML = '';
      cfg.networks.forEach(function (net) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ej-pay-net-btn';
        b.setAttribute('data-net', net.key);
        b.textContent = net.label;
        b.addEventListener('click', function () {
          selectedKey = net.key;
          renderPayModalNet(selectedKey);
        });
        payNetsWrap.appendChild(b);
      });
    }

    var copyBtn = qs('#ejCopyAddrBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var addr = (qs('#ejPayAddr') || {}).textContent || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(addr).then(function () { showToast('收款地址已复制'); });
        } else {
          var ta = document.createElement('textarea');
          ta.value = addr;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta);
          showToast('收款地址已复制');
        }
      });
    }

    if (buyBtn) {
      buyBtn.addEventListener('click', function () {
        coErr.textContent = '';
        var email = (emailInput.value || '').trim();
        if (!validEmail(email)) {
          coErr.textContent = '请填写有效的收货电子邮箱，用于接收交付资料。';
          emailInput.focus();
          return;
        }
        var qty = parseInt(qtyInput.value, 10) || 1;
        var totalStr = (unitPrice * qty).toFixed(2);
        var origText = buyBtn.textContent;
        buyBtn.disabled = true;
        buyBtn.textContent = '正在生成订单...';

        setTimeout(function () {
          buyBtn.textContent = '订单已生成，正在调起支付...';
          var orderNo = makeOrderNo();
          saveOrder({
            orderNo: orderNo,
            productName: productName,
            qty: qty,
            total: totalStr,
            email: email,
            network: getNet(selectedKey).label,
            createdAt: new Date().toISOString()
          });

          setTimeout(function () {
            buyBtn.disabled = false;
            buyBtn.textContent = origText;

            qs('#ejPayOrderNo').textContent = orderNo;
            qs('#ejPayProdName').textContent = productName;
            qs('#ejPayQty').textContent = String(qty) + ' 个';
            qs('#ejPayEmail').textContent = email;
            qs('#ejPayTotal').textContent = '$' + totalStr;
            qs('#ejPayDeliverTip').textContent = isB2b
              ? '扫码核对对应结算网络并足额转入后，主体资料与超管交接指引将发送至您的收件邮箱。'
              : '扫码核对对应结算网络并足额转入后，账号卡密将自动发送至您的收件邮箱。';

            renderPayModalNet(selectedKey);
            startCountdown(cfg.countdownMinutes || 15);
            openModal('ejPayModal');
            showToast('订单 ' + orderNo + ' 已生成');
          }, 320);
        }, 420);
      });
    }
  }
})();
