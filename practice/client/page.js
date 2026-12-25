// The small tab that opens the practice orders and emails, and a pretend Paystack window.
const make = (tag, css, text) => {
  const el = document.createElement(tag);
  el.style.cssText = css;
  if (text) el.textContent = text;
  return el;
};

const label = make("a", "position:fixed;left:0;top:50%;z-index:999990;padding:10px 2px;background:#000;color:#fff;font:600 11px/1.2 system-ui;text-decoration:none;writing-mode:vertical-rl;transform:translateY(-50%) rotate(180deg);border-radius:6px 0 0 6px", "Orders and emails");
label.title = "Practice copy: see the orders and emails it made";
label.href = "/__practice";
label.target = "_blank";
document.body.append(label);

window.PaystackPop = {
  setup: ({ amount, ref, callback, onClose }) => ({
    openIframe() {
      const back = make("div", "position:fixed;inset:0;z-index:1000002;display:grid;place-items:center;background:rgba(23,20,15,.6);font:16px/1.5 system-ui");
      const box = make("div", "width:min(340px,90vw);padding:28px;border-radius:6px;background:#fff;color:#17140f");
      const button = "width:100%;min-height:44px;margin-top:10px;border-radius:4px;border:1px solid #17140f;font:inherit;cursor:pointer;";
      const pay = make("button", `${button}background:#17140f;color:#fff`, "Pay");
      const stop = make("button", `${button}background:#fff;color:#17140f`, "Cancel");
      pay.onclick = async () => {
        pay.disabled = true;
        await fetch("/__practice/pay", { method: "POST", body: JSON.stringify({ reference: ref, amount }) });
        back.remove();
        callback({ reference: ref });
      };
      stop.onclick = () => { back.remove(); onClose?.(); };
      box.append(make("strong", "display:block;font-size:20px", `Practice payment: R${(amount / 100).toFixed(2)}`), make("p", "margin:6px 0 10px", "No card needed. No money is taken."), pay, stop);
      back.append(box);
      document.body.append(back);
      pay.focus();
    },
  }),
};
