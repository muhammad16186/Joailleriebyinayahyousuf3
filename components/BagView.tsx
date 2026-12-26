import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND_INFO, PRODUCTS } from '../data/catalog';
import { CartItem, PlacedOrder, WireOption } from '../types';
import {
  calculateCartTotals,
  formatPKR,
  validatePromoCode,
} from '../utils/bundles';
import { ProductImage } from './ProductImage';
import { ReceiptCard } from './ReceiptCard';

const JOTFORM_FORM_ID = '262191070038450';
const JOTFORM_SUBMIT_URL = `https://submit.jotform.com/submit/${JOTFORM_FORM_ID}`;

// Exact Product List widget IDs from JotForm 262191070038450
const JOTFORM_PRODUCT_IDS: Record<string, string> = {
  'rose-quartz-wire-wrapped-stud-earrings': '1004',
  'crystal-and-pearl-drop-earrings': '1005',
  'gold-spiral-earrings': '1006',
  'amethyst-wire-wrapped-drop-earrings': '1007',
  'blue-wire-wrapped-drop-earrings': '1008',
  'lavender-jade-stud-earrings': '1009',
  'moonstone-pearl-cluster-drop-earrings': '1010',
  'classic-gold-wire-hoop': '1011',
  'crimson-spiral-earrings': '1012',
  'garnet-wire-wrapped-drop-earrings': '1013',
  'sapphire-wire-wrapped-drop-earrings': '1014',
  'waterdrop-pearl-cluster-drop-earrings': '1015',
  'twisted-pearl-loops': '1016',
  'pearl-symphony': '1017',
  'garnet-pearl-cluster-drop-earrings': '1018',
  'sapphire-pearl-cluster-drop-earrings': '1019',
  'pearl-cluster-drop-earrings': '1020',
  'gold-spiral-pearl-stud-earrings': '1021',
  'woven-lavender-charm': '1022',
  'woven-lagoon-charms': '1023',
  'turquoise-spiral-ring': '1024',
  'bohemian-pearl-wrap': '1025',
  'pink-sphere-ring': '1026',
  'green-pearl-cluster-drop-earrings': '1027',
  'white-pearl-cluster-drop-earrings': '1028',
  evergreen: '1029',
  'midnight-pearl': '1030',
  'pearl-blossom': '1031',
  'smokey-love': '1032',
  'pearl-petals': '1033',
  'rose-twirl': '1034',
  'plum-royale': '1035',
  'zig-zag-pebble': '1036',
  'dusk-stone': '1037',
  'crimson-cube': '1038',
  'forest-flame': '1039',
  'soft-pink-square': '1040',
};

interface BagViewProps {
  cart: CartItem[];
  lastOrder: PlacedOrder | null;
  onUpdateQty: (productId: string, wire: WireOption, delta: number) => void;
  onRemoveItem: (productId: string, wire: WireOption) => void;
  onPlaceOrder: (order: PlacedOrder) => void;
  onExplore: () => void;
}

const COUNTRIES = [
  'Pakistan',
  'United Arab Emirates',
  'Saudi Arabia',
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Qatar',
  'Kuwait',
  'Oman',
  'Bahrain',
  'Germany',
  'India',
  'Bangladesh',
  'Malaysia',
  'Singapore',
];

function appendHidden(form: HTMLFormElement, name: string, value: string) {
  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = name;
  input.value = value;
  form.appendChild(input);
}

export function BagView({
  cart,
  lastOrder,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onExplore,
}: BagViewProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postal, setPostal] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [shippingSame, setShippingSame] = useState(true);
  const [shipAddrLine1, setShipAddrLine1] = useState('');
  const [shipAddrLine2, setShipAddrLine2] = useState('');
  const [shipCity, setShipCity] = useState('');
  const [shipState, setShipState] = useState('');
  const [shipPostal, setShipPostal] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoError, setPromoError] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);
  const [showLastReceipt, setShowLastReceipt] = useState(false);

  const totals = calculateCartTotals(cart, appliedPromo);
  const progressPct = Math.min(
    100,
    Math.round((totals.afterPromoSubtotal / BRAND_INFO.freeShippingThreshold) * 100)
  );

  const handleApplyPromo = () => {
    const result = validatePromoCode(promoInput);
    if (!result.valid) {
      setAppliedPromo('');
      setPromoError(result.error || 'Invalid promo code.');
      return;
    }
    setAppliedPromo(result.code);
    setPromoError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter both your first and last name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid contact number.');
      return;
    }
    if (
      !addrLine1.trim() ||
      !addrLine2.trim() ||
      !city.trim() ||
      !state.trim() ||
      !postal.trim() ||
      !country.trim()
    ) {
      setError(
        'Please complete every billing address field (street address, line 2, city, state/province, postal code, and country).'
      );
      return;
    }
    if (
      !shippingSame &&
      (!shipAddrLine1.trim() || !shipCity.trim() || !shipState.trim())
    ) {
      setError('Please complete your shipping address details.');
      return;
    }

    setError('');
    setSubmitting(true);

    const orderItems = cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: product.id,
          name: product.name,
          category: product.category,
          collection: product.collection,
          image: product.image,
          price: product.price,
          quantity: item.quantity,
          wire: item.wire,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const billingFormatted = [
      addrLine1.trim(),
      addrLine2.trim(),
      `${city.trim()}, ${state.trim()} ${postal.trim()}`,
      country.trim(),
    ]
      .filter(Boolean)
      .join(', ');

    const shippingFormatted = shippingSame
      ? billingFormatted
      : [
          shipAddrLine1.trim(),
          shipAddrLine2.trim(),
          [shipCity.trim(), shipState.trim(), shipPostal.trim()]
            .filter(Boolean)
            .join(', '),
        ]
          .filter(Boolean)
          .join(', ');

    const instructionLines = [
      '=== ORDER DETAILS ===',
      ...orderItems.map(
        (i) =>
          `- ${i.quantity}x ${i.name} (${
            i.wire === 'copper' ? 'Copper wire inquiry' : 'Brass golden wire'
          }) — ${formatPKR(i.price * i.quantity)}`
      ),
      '',
      `Subtotal: ${formatPKR(totals.subtotal)}`,
      ...(totals.bundleDiscount > 0
        ? [`Bundle Discount: -${formatPKR(totals.bundleDiscount)}`]
        : []),
      ...(totals.promoPercent > 0
        ? [
            `Promo Code: ${totals.promoCode} (${totals.promoPercent}% off) — -${formatPKR(totals.promoDiscount)}`,
            `Price After Discount: ${formatPKR(totals.afterPromoSubtotal)}`,
          ]
        : []),
      `Delivery: ${totals.deliveryFee === 0 ? 'FREE' : formatPKR(totals.deliveryFee)}`,
      `Final Total (PKR): ${formatPKR(totals.total)}`,
      `Payment Method: Cash on Delivery`,
      ...(note.trim() ? ['', `Customer Note: ${note.trim()}`] : []),
    ];

    const now = new Date();
    const placed: PlacedOrder = {
      orderNumber: '',
      createdAt: now.toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      placedAtTime: now.toLocaleTimeString('en-PK', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      customerName: `${firstName.trim()} ${lastName.trim()}`,
      phone: phone.trim(),
      email: email.trim(),
      city: city.trim(),
      address: billingFormatted,
      billingAddress: billingFormatted,
      shippingAddress: shippingFormatted,
      shippingSameAsBilling: shippingSame,
      paymentMethod: 'cod',
      items: orderItems,
      subtotal: totals.subtotal,
      bundleDiscount: totals.bundleDiscount,
      trio500Sets: totals.trio500Sets,
      trio800Sets: totals.trio800Sets,
      afterPromoSubtotal: totals.afterPromoSubtotal,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      ...(totals.promoPercent > 0
        ? {
            promoCode: totals.promoCode,
            promoPercent: totals.promoPercent,
            promoDiscount: totals.promoDiscount,
          }
        : {}),
      note: note.trim() || undefined,
      submittedToJotform: true,
    };

    // Submit directly to JotForm via a native HTML form POST into a hidden iframe mounted on
    // document.body so switching to the confirmation screen never aborts the request.
    let done = false;
    let submitted = false;
    const finishSubmission = () => {
      if (done) return;
      done = true;
      setSubmitting(false);
      setConfirmedOrder(placed);
      onPlaceOrder(placed);
    };

    const existingHost = document.getElementById('joaillerie-jf-submit-host');
    if (existingHost) {
      existingHost.remove();
    }
    const host = document.createElement('div');
    host.id = 'joaillerie-jf-submit-host';
    host.style.display = 'none';
    host.setAttribute('aria-hidden', 'true');

    const frameName = `jotform_direct_submit_${Date.now()}`;
    const iframe = document.createElement('iframe');
    iframe.name = frameName;
    iframe.title = 'JotForm order submission';
    iframe.style.display = 'none';
    iframe.onload = () => {
      if (!submitted) return;
      finishSubmission();
      setTimeout(() => host.remove(), 5000);
    };
    host.appendChild(iframe);

    const form = document.createElement('form');
    form.action = JOTFORM_SUBMIT_URL;
    form.method = 'POST';
    form.target = frameName;
    form.acceptCharset = 'utf-8';
    form.style.display = 'none';

    appendHidden(form, 'formID', JOTFORM_FORM_ID);
    appendHidden(form, 'simple_spc', `${JOTFORM_FORM_ID}-${JOTFORM_FORM_ID}`);
    appendHidden(form, 'simple_fpc', '43');
    appendHidden(form, 'payment_version', '4');
    appendHidden(form, 'payment_total_checksum', '');
    appendHidden(
      form,
      'payment_discount_value',
      totals.promoDiscount > 0 ? String(totals.promoDiscount) : ''
    );
    appendHidden(form, 'coupon', totals.promoCode || '');
    appendHidden(form, 'minTotalOrderAmount', '300');
    appendHidden(form, 'eventObserver', '1');
    appendHidden(form, 'eventObserverPayment', 'control_payment');
    appendHidden(form, 'submitSource', 'form');
    appendHidden(form, 'submitDate', String(Date.now()));
    appendHidden(form, 'website', '');
    appendHidden(form, 'q2_fullName2[first]', firstName.trim());
    appendHidden(form, 'q2_fullName2[last]', lastName.trim());
    appendHidden(form, 'q3_email3', email.trim());
    appendHidden(form, 'q5_contactNumber[full]', phone.trim());
    appendHidden(form, 'q4_billingAddress[addr_line1]', addrLine1.trim());
    appendHidden(form, 'q4_billingAddress[addr_line2]', addrLine2.trim());
    appendHidden(form, 'q4_billingAddress[city]', city.trim());
    appendHidden(form, 'q4_billingAddress[state]', state.trim());
    appendHidden(form, 'q4_billingAddress[postal]', postal.trim());
    appendHidden(form, 'q4_billingAddress[country]', country.trim());
    appendHidden(form, 'q17_isShipping17', shippingSame ? 'Yes' : 'No');
    if (!shippingSame) {
      appendHidden(form, 'q10_shippingAdress[addr_line1]', shipAddrLine1.trim());
      if (shipAddrLine2.trim()) {
        appendHidden(form, 'q10_shippingAdress[addr_line2]', shipAddrLine2.trim());
      }
      appendHidden(form, 'q10_shippingAdress[city]', shipCity.trim());
      appendHidden(form, 'q10_shippingAdress[state]', shipState.trim());
      if (shipPostal.trim()) {
        appendHidden(form, 'q10_shippingAdress[postal]', shipPostal.trim());
      }
    }
    appendHidden(form, 'q46_paymentMethod', 'Cash on Delivery');
    appendHidden(form, 'q14_specialInstructions', instructionLines.join('\n'));

    // Populate JotForm Product List widget quantities for matched products
    const qtyByPid = new Map<string, number>();
    for (const item of orderItems) {
      const pid = JOTFORM_PRODUCT_IDS[item.productId];
      if (!pid) continue;
      qtyByPid.set(pid, (qtyByPid.get(pid) ?? 0) + item.quantity);
    }
    qtyByPid.forEach((qty, pid) => {
      appendHidden(form, 'q43_myProducts[][id]', pid);
      appendHidden(form, `q43_myProducts[special_${pid}][item_0]`, String(qty));
    });

    host.appendChild(form);
    document.body.appendChild(host);

    submitted = true;
    form.submit();

    // Safety fallback in case a browser suppresses cross-origin iframe onload
    setTimeout(finishSubmission, 2500);
  };

  if (confirmedOrder) {
    return (
      <div className="order-section space-y-5 max-w-2xl mx-auto">
        <div className="rounded-3xl bg-white tile-shadow p-6 sm:p-8 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#E6F4EC] text-[#146C43] flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#172422]">
            Order Submitted!
          </h2>
          <p className="text-sm text-[#2A3937] max-w-md mx-auto leading-relaxed font-medium">
            Your unique order ID will be emailed to you, from which you can track your order.
          </p>
          <p className="text-xs text-[#5A6D6A] max-w-md mx-auto leading-relaxed">
            Thank you, {confirmedOrder.customerName}. Please keep an eye on{' '}
            <span className="font-medium text-[#0E3A34]">{confirmedOrder.email}</span>{' '}
            for your tracking details.
          </p>
        </div>

        <ReceiptCard
          order={confirmedOrder}
          onContinueShopping={() => {
            setConfirmedOrder(null);
            onExplore();
          }}
          continueLabel="Continue Shopping"
        />
      </div>
    );
  }

  if (showLastReceipt && lastOrder) {
    return (
      <div className="order-section">
        <ReceiptCard
          order={lastOrder}
          onContinueShopping={() => setShowLastReceipt(false)}
          continueLabel="Back to Bag"
        />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="order-section max-w-lg mx-auto space-y-5">
        <div className="rounded-3xl bg-white tile-shadow p-8 sm:p-10 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EEF3F1] text-[#0E3A34] flex items-center justify-center">
            <ShoppingBag className="w-7 h-7 stroke-[1.6]" />
          </div>
          <h2 className="font-display text-xl font-semibold text-[#172422] mt-4">
            Your bag is empty
          </h2>
          <p className="text-sm text-[#5A6D6A] mt-1.5">
            Explore {PRODUCTS.length} handmade earrings and rings — bundle any three Rs. 200 wire-wrapped earrings for Rs. 500.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-6 h-11 px-6 rounded-full bg-[#0E3A34] text-white text-sm font-semibold hover:bg-[#164C44] transition cursor-pointer"
          >
            Browse Collection
          </button>
        </div>

        {lastOrder && (
          <div className="rounded-2xl bg-white tile-shadow p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-[#667875]">Last order placed</p>
              <p className="text-sm font-semibold text-[#172422] tabular-nums truncate">
                {lastOrder.createdAt} · {formatPKR(lastOrder.total)}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowLastReceipt(true)}
                className="text-xs font-semibold text-[#0E3A34] hover:underline cursor-pointer"
              >
                Receipt
              </button>
              <a
                href={BRAND_INFO.trackOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#4F615E] inline-flex items-center gap-1 hover:text-[#0E3A34]"
              >
                Track
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="order-section grid lg:grid-cols-12 gap-6 items-start">
      {/* Items & Order Summary Column */}
      <div className="lg:col-span-6 space-y-4">
        {/* Free shipping progress */}
        <div className="rounded-2xl bg-white tile-shadow p-4">
          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
            <span className="font-medium text-[#172422]">
              {totals.freeShippingRemaining === 0
                ? 'Unlocked free shipping!'
                : `Add ${formatPKR(totals.freeShippingRemaining)} more for free shipping`}
            </span>
            <span className="text-xs text-[#5A6D6A] tabular-nums">
              {progressPct}%
            </span>
          </div>
          <div className="mt-2.5 h-2 rounded-full bg-[#E8EEEC] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0E3A34] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart List */}
        <div className="rounded-3xl bg-white tile-shadow divide-y divide-[#EEF2F0] overflow-hidden">
          {cart.map((item) => {
            const product = PRODUCTS.find((p) => p.id === item.productId);
            if (!product) return null;
            return (
              <div
                key={`${item.productId}-${item.wire}`}
                className="p-4 flex gap-3.5 items-center"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#EDF2F0] shrink-0">
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-[#172422] leading-snug truncate">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-[#667875] mt-0.5">
                    {item.wire === 'copper' ? 'Copper wire (inquiry)' : 'Brass golden wire'}
                    {product.bundleGroup ? ' · Bundle eligible' : ''}
                  </p>
                  <p className="text-sm font-semibold text-[#0E3A34] mt-1 tabular-nums">
                    {formatPKR(product.price * item.quantity)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.productId, item.wire)}
                    aria-label={`Remove ${product.name}`}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#788885] hover:bg-[#FCECEC] hover:text-[#B83B3B] transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-1.5 rounded-full bg-[#F2F6F4] p-0.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, item.wire, -1)}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#172422] shadow-xs cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-xs font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, item.wire, 1)}
                      aria-label="Increase quantity"
                      className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#172422] shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card with Live Promo Codes */}
        <div className="rounded-3xl bg-white tile-shadow p-5 space-y-3 text-sm">
          <div className="space-y-2 pb-2 border-b border-[#EEF2F0]">
            <label
              htmlFor="promo-code-input"
              className="text-xs font-semibold text-[#2A3937] flex items-center gap-1.5"
            >
              <Tag className="w-3.5 h-3.5 text-[#0E3A34]" />
              <span>Enter Coupon / Promo Code</span>
            </label>
            {appliedPromo && totals.promoPercent > 0 ? (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#EEF3F1] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0E3A34] tracking-wide">
                    {totals.promoCode} · {totals.promoPercent}% off
                  </p>
                  <p className="text-[11px] text-[#146C43] font-medium tabular-nums">
                    Saving {formatPKR(totals.promoDiscount)} on your order
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedPromo('');
                    setPromoInput('');
                    setPromoError('');
                  }}
                  aria-label="Remove promo code"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#4F615E] hover:bg-white transition shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="promo-entry flex gap-2">
                <input
                  id="promo-code-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    if (promoError) setPromoError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyPromo();
                    }
                  }}
                  placeholder="Enter Coupon / Promo Code"
                  maxLength={32}
                  className="flex-1 h-10 rounded-xl bg-[#F7F9F8] border border-[#E0E7E4] px-3 text-xs font-medium tracking-wide text-[#172422] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34]"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="h-10 px-4 rounded-xl bg-[#0E3A34] text-white text-xs font-semibold hover:bg-[#164C44] active:scale-[0.98] transition shrink-0 cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}
            {promoError && (
              <p role="alert" className="text-[11px] font-medium text-[#B83B3B]">
                {promoError}
              </p>
            )}
          </div>

          <div className="flex justify-between text-[#4A5C59]">
            <span>Subtotal ({totals.itemCount} items)</span>
            <span className="tabular-nums">{formatPKR(totals.subtotal)}</span>
          </div>
          {totals.bundleDiscount > 0 && (
            <div className="flex justify-between text-[#146C43] font-medium">
              <span>
                Bundle discount
                {totals.trio500Sets > 0 ? ` (${totals.trio500Sets}× Trio 500)` : ''}
                {totals.trio800Sets > 0 ? ` (${totals.trio800Sets}× Trio 800)` : ''}
              </span>
              <span className="tabular-nums">-{formatPKR(totals.bundleDiscount)}</span>
            </div>
          )}
          {totals.promoPercent > 0 && (
            <>
              <div className="flex justify-between text-[#146C43] font-medium">
                <span>
                  Discount ({totals.promoCode} · {totals.promoPercent}% off)
                </span>
                <span className="tabular-nums">-{formatPKR(totals.promoDiscount)}</span>
              </div>
              <div className="flex justify-between text-[#2A3937] font-medium">
                <span>Discounted subtotal</span>
                <span className="tabular-nums">{formatPKR(totals.afterPromoSubtotal)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between text-[#4A5C59]">
            <span>Delivery (standard)</span>
            <span className="tabular-nums">
              {totals.deliveryFee === 0 ? 'FREE' : formatPKR(totals.deliveryFee)}
            </span>
          </div>
          <div className="border-t border-[#E6ECE9] pt-3 flex justify-between font-semibold text-[#0E3A34] text-base">
            <span>Final Total</span>
            <span className="tabular-nums">{formatPKR(totals.total)}</span>
          </div>
        </div>
      </div>

      {/* Custom Luxury Checkout Form — Submits Directly Without Leaving the App */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-6 rounded-3xl bg-white tile-shadow p-5 sm:p-6 space-y-4"
        noValidate
      >
        <div>
          <h2 className="font-display text-xl font-semibold text-[#172422]">
            Order &amp; Delivery Details
          </h2>
          <p className="text-xs text-[#5A6D6A] mt-0.5">
            Dispatched within 5 working days · Cash on Delivery
          </p>
        </div>

        {/* Full Name */}
        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="First Name *"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
          />
          <input
            type="text"
            placeholder="Last Name *"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
          />
        </div>

        {/* Contact */}
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="email"
            placeholder="Email Address *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
          />
          <input
            type="tel"
            placeholder="Contact Number *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
          />
        </div>

        {/* Billing Address */}
        <div className="space-y-3 pt-1">
          <p className="text-xs font-semibold text-[#2A3937]">
            Billing Address <span className="text-[#B83B3B]">*</span>
          </p>
          <input
            type="text"
            placeholder="Street Address *"
            value={addrLine1}
            onChange={(e) => setAddrLine1(e.target.value)}
            required
            className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
          />
          <input
            type="text"
            placeholder="Street Address Line 2 *"
            value={addrLine2}
            onChange={(e) => setAddrLine2(e.target.value)}
            required
            className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="City *"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
            />
            <input
              type="text"
              placeholder="State / Province *"
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
              className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Postal / Zip Code *"
              value={postal}
              onChange={(e) => setPostal(e.target.value)}
              required
              className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
            />
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Country"
              required
              className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition cursor-pointer"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Shipping Address Same Toggle */}
        <div className="pt-1">
          <p className="text-xs font-semibold text-[#2A3937] mb-2">
            Is shipping address same as billing address?
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShippingSame(true)}
              className={`h-10 rounded-2xl text-xs font-semibold border transition cursor-pointer ${
                shippingSame
                  ? 'border-[#0E3A34] bg-[#EEF3F1] text-[#0E3A34]'
                  : 'border-[#E0E7E4] text-[#4A5C59]'
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setShippingSame(false)}
              className={`h-10 rounded-2xl text-xs font-semibold border transition cursor-pointer ${
                !shippingSame
                  ? 'border-[#0E3A34] bg-[#EEF3F1] text-[#0E3A34]'
                  : 'border-[#E0E7E4] text-[#4A5C59]'
              }`}
            >
              No
            </button>
          </div>
        </div>

        {!shippingSame && (
          <div className="space-y-3 pt-1">
            <p className="text-xs font-semibold text-[#2A3937]">
              Shipping Address <span className="text-[#B83B3B]">*</span>
            </p>
            <input
              type="text"
              placeholder="Shipping Street Address *"
              value={shipAddrLine1}
              onChange={(e) => setShipAddrLine1(e.target.value)}
              className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
            />
            <input
              type="text"
              placeholder="Shipping Street Address Line 2 (optional)"
              value={shipAddrLine2}
              onChange={(e) => setShipAddrLine2(e.target.value)}
              className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="City *"
                value={shipCity}
                onChange={(e) => setShipCity(e.target.value)}
                className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
              />
              <input
                type="text"
                placeholder="State *"
                value={shipState}
                onChange={(e) => setShipState(e.target.value)}
                className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
              />
              <input
                type="text"
                placeholder="Postal"
                value={shipPostal}
                onChange={(e) => setShipPostal(e.target.value)}
                className="w-full h-11 rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition"
              />
            </div>
          </div>
        )}

        {/* Payment Method — Cash on Delivery */}
        <div>
          <p className="text-xs font-semibold text-[#2A3937] mb-2">Payment Method</p>
          <div className="h-11 rounded-2xl border border-[#0E3A34] bg-[#EEF3F1] px-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0E3A34]">
              Cash on Delivery
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#0E3A34]" />
          </div>
        </div>

        {/* Special Instructions */}
        <textarea
          rows={2}
          placeholder="Special Instructions (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full rounded-2xl bg-[#F7F9F8] border border-[#E0E7E4] px-3.5 py-2.5 text-sm text-[#172422] placeholder:text-[#788885] focus:bg-white focus:outline-none focus:border-[#0E3A34] transition resize-none"
        />

        {error && (
          <p role="alert" className="text-xs font-medium text-[#B83B3B] leading-snug">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-2xl bg-[#0E3A34] text-white text-sm font-semibold hover:bg-[#164C44] active:scale-[0.98] disabled:opacity-75 transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting Order...</span>
            </>
          ) : (
            <span>Complete Order · {formatPKR(totals.total)}</span>
          )}
        </button>

        <p className="text-[11px] text-center text-[#667875] leading-relaxed">
          Your unique order ID will be emailed to you, from which you can track your order.
        </p>
      </form>
    </div>
  );
}
