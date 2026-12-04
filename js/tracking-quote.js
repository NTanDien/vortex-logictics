/**
 * VORTEX LOGISTICS — Tracking Drawer, Smart Rate Estimator & E-Waybill Signature
 */
(function (global) {
  'use strict';

  const MOCK_SHIPMENTS = [
    {
      id: 'VTX-884920',
      mode: 'OCEAN FREIGHT // REEFER 40HC',
      route: 'CÁT LÁI (VNSGN) → ROTTERDAM (NLRTM)',
      carrier: 'MV VORTEX TITAN // VOY. 084W',
      containerNo: 'MSCU 948210-4 (40\' HC REEFER)',
      coords: '01.2644° N, 103.8220° E',
      customsStatus: 'LUỒNG XANH — PRE-CLEARED (EDI)',
      telemetryNote: 'Nhiệt độ khoang lạnh: -18.4°C • Độ ẩm: 42%',
      eta: '14/12/2026 • 09:30 CET',
      progress: 68,
      statusLabel: 'ĐANG VẬN CHUYỂN TRÊN BIỂN',
      milestones: [
        {
          time: '01/12/2026 • 08:20 ICT',
          title: 'Tiếp nhận & Niêm phong E-Seal tại Cát Lái',
          detail: 'Hoàn tất cân đo thể tích và đóng container lạnh -18.4°C tại Depot SGN-02.',
          state: 'completed',
        },
        {
          time: '02/12/2026 • 14:05 ICT',
          title: 'Thông quan điện tử VNACCS hoàn tất',
          detail: 'Phân luồng Xanh ưu tiên, xác nhận chứng nhận xuất xứ C/O Form EUR.1.',
          state: 'completed',
        },
        {
          time: '04/12/2026 • 18:10 SGT',
          title: 'Quá cảnh Singapore (PSA Tuas Mega Port)',
          detail: 'Tín hiệu AIS ổn định ngoài khơi eo biển Malacca, hướng về kênh đào Suez.',
          state: 'current',
        },
        {
          time: '14/12/2026 • 09:30 CET (Dự kiến)',
          title: 'Cập cảng Rotterdam & Giao chặng cuối',
          detail: 'Cầu bến Maasvlakte II đã cấp slot bốc dỡ tự động AGV.',
          state: 'pending',
        },
      ],
    },
    {
      id: 'VTX-202699',
      mode: 'AIR CARGO // NEXT-FLIGHT-OUT',
      route: 'TÂN SƠN NHẤT (SGN) → LOS ANGELES (LAX)',
      carrier: 'VTX-747F CHARTER // FLT 902',
      containerNo: 'AWB 618-8849-2026 (ULD PMC)',
      coords: '35.6762° N, 139.6503° E',
      customsStatus: 'GDP PRIORITY CLEARED',
      telemetryNote: 'Chống sốc < 0.3G • Khoang điều áp 20.5°C',
      eta: '05/12/2026 • 21:15 PST',
      progress: 82,
      statusLabel: 'ĐANG BAY QUA THÁI BÌNH DƯƠNG',
      milestones: [
        {
          time: '03/12/2026 • 22:00 ICT',
          title: 'Đóng kiện chống tĩnh điện tại Kho Công nghệ cao',
          detail: 'Linh kiện bán dẫn & thiết bị y tế đạt chuẩn đóng gói IATA DGR.',
          state: 'completed',
        },
        {
          time: '04/12/2026 • 02:35 ICT',
          title: 'Thông quan nhanh & Kiểm tra an ninh SCSC',
          detail: 'Hoàn tất soi chiếu kép và thông quan điện tử trong 2 giờ 40 phút.',
          state: 'completed',
        },
        {
          time: '04/12/2026 • 17:45 JST',
          title: 'Tiếp nhiên liệu kỹ thuật tại Narita (NRT)',
          detail: 'Dữ liệu vệ tinh ADS-B xác nhận chuyên cơ đang tiếp tục chặng vượt Thái Bình Dương.',
          state: 'current',
        },
        {
          time: '05/12/2026 • 21:15 PST (Dự kiến)',
          title: 'Hạ cánh LAX & Bàn giao kho Silicon Valley',
          detail: 'Xe tải điều nhiệt chuyên dụng đã sẵn sàng nhận hàng tại Cargo Terminal 4.',
          state: 'pending',
        },
      ],
    },
    {
      id: 'VTX-104582',
      mode: 'MULTIMODAL // SEA-ROAD EXPRESS',
      route: 'HẢI PHÒNG (VNHPH) → SINGAPORE (SGSIN)',
      carrier: 'VTX E-LOCK #44 + MV MERLION',
      containerNo: 'VTXU 410885-9 (20\' DC)',
      coords: '10.3460° N, 107.0843° E',
      customsStatus: 'ĐÃ THÔNG QUAN — BÀN GIAO CHẶNG CUỐI',
      telemetryNote: 'Khóa niêm phong GPS: KÍN TUYỆT ĐỐI',
      eta: '04/12/2026 • 23:00 SGT',
      progress: 94,
      statusLabel: 'ĐANG GIAO CHẶNG CUỐI TẠI SINGAPORE',
      milestones: [
        {
          time: '01/12/2026 • 09:00 ICT',
          title: 'Nhận hàng tại KCN VSIP Hải Phòng',
          detail: 'Xe đầu kéo Euro-6 gắn định vị GPS khởi hành ra cảng Lạch Huyện.',
          state: 'completed',
        },
        {
          time: '01/12/2026 • 17:30 ICT',
          title: 'Xếp dỡ lên tàu feeder MV Merlion',
          detail: 'Khai báo EDI hải quan xuất khẩu hoàn tất trước giờ tàu rời bến.',
          state: 'completed',
        },
        {
          time: '04/12/2026 • 11:20 SGT',
          title: 'Cập cảng PSA Singapore & Giải phóng bãi',
          detail: 'Container đã qua cổng Gate-Out tự động sau 35 phút thông quan nhập khẩu.',
          state: 'completed',
        },
        {
          time: '04/12/2026 • 18:45 SGT',
          title: 'Xe giao hàng chặng cuối đến Jurong Hub',
          detail: 'Cách điểm nhận 14 km — Dự kiến hoàn tất ký nhận điện tử e-POD trong tối nay.',
          state: 'current',
        },
      ],
    },
  ];

  const TARIFF_TABLE = {
    'SGN-SIN': {
      label: 'SGN → SIN',
      sea: { basePerRt: 118, minCharge: 290, fuelRate: 0.14, handling: 65, transit: '3 – 4 NGÀY' },
      air: { basePerKg: 2.35, minCharge: 220, fuelRate: 0.18, handling: 85, transit: '1 – 2 NGÀY' },
      road: { basePerEqKg: 1.05, minCharge: 260, fuelRate: 0.12, handling: 75, transit: '4 – 5 NGÀY' },
    },
    'SGN-RTM': {
      label: 'SGN → RTM',
      sea: { basePerRt: 245, minCharge: 580, fuelRate: 0.16, handling: 110, transit: '24 – 28 NGÀY' },
      air: { basePerKg: 5.4, minCharge: 490, fuelRate: 0.2, handling: 135, transit: '2 – 3 NGÀY' },
      road: { basePerEqKg: 2.85, minCharge: 540, fuelRate: 0.15, handling: 120, transit: '11 – 14 NGÀY' },
    },
    'HPH-LAX': {
      label: 'HPH → LAX',
      sea: { basePerRt: 265, minCharge: 620, fuelRate: 0.17, handling: 115, transit: '16 – 20 NGÀY' },
      air: { basePerKg: 5.85, minCharge: 530, fuelRate: 0.21, handling: 145, transit: '2 – 3 NGÀY' },
      road: { basePerEqKg: 3.1, minCharge: 590, fuelRate: 0.16, handling: 125, transit: '8 – 10 NGÀY' },
    },
  };

  const MODE_LABELS = {
    sea: 'OCEAN FREIGHT',
    air: 'AIR CARGO',
    road: 'MULTIMODAL',
  };

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));

  class ToastNotifier {
    constructor(stackEl) {
      this.stack = stackEl;
    }

    show(code, message, duration = 5200) {
      if (!this.stack) return;
      const toast = document.createElement('div');
      toast.className = 'toast';

      const head = document.createElement('div');
      head.className = 'toast__head';

      const codeEl = document.createElement('span');
      codeEl.className = 'toast__code';
      codeEl.textContent = code;

      const opsEl = document.createElement('span');
      opsEl.className = 'mono-tag';
      opsEl.textContent = 'VORTEX OPS';

      head.append(codeEl, opsEl);

      const msgEl = document.createElement('div');
      msgEl.className = 'toast__msg';
      msgEl.textContent = message;

      toast.append(head, msgEl);

      this.stack.appendChild(toast);
      requestAnimationFrame(() => {
        toast.classList.add('is-visible');
      });

      setTimeout(() => {
        toast.classList.remove('is-visible');
        setTimeout(() => {
          toast.remove();
        }, 380);
      }, duration);
    }
  }

  class TrackingManager {
    constructor(toast, onModalToggle) {
      this.toast = toast;
      this.onModalToggle = onModalToggle;

      this.form = document.getElementById('trackingForm');
      this.input = document.getElementById('trackingInput');
      this.modal = document.getElementById('trackingModal');
      this.modalTitle = document.getElementById('trackingModalTitle');
      this.modalBody = document.getElementById('trackingModalBody');
      this.closeBtn = document.getElementById('trackingModalClose');
      this.backdrop = document.getElementById('trackingModalBackdrop');

      this.lastFocusedEl = null;
      this.bindEvents();
    }

    bindEvents() {
      if (this.form) {
        this.form.addEventListener('submit', (e) => {
          e.preventDefault();
          const code = (this.input ? this.input.value : '').trim().toUpperCase();
          if (!code) {
            this.toast.show('NHẬP MÃ VẬN ĐƠN', 'Vui lòng nhập mã vận đơn hoặc bấm chọn một mã mẫu (VD: VTX-884920).');
            if (this.input) this.input.focus();
            return;
          }
          this.openShipment(code);
        });
      }

      document.querySelectorAll('[data-sample-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-sample-id');
          if (this.input) this.input.value = id;
          this.openShipment(id);
        });
      });

      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', () => this.closeModal());
      }
      if (this.backdrop) {
        this.backdrop.addEventListener('click', () => this.closeModal());
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modal && this.modal.classList.contains('is-open')) {
          this.closeModal();
        }
      });
    }

    openShipment(code) {
      const normalized = code.trim().toUpperCase();
      const found = MOCK_SHIPMENTS.find((s) => s.id === normalized);

      if (this.modalTitle) {
        this.modalTitle.textContent = normalized;
      }

      if (this.modalBody) {
        if (found) {
          this.modalBody.innerHTML = this.renderShipmentHtml(found);
        } else {
          this.modalBody.innerHTML = this.renderNotFoundHtml(normalized);
          this.modalBody.querySelectorAll('[data-modal-sample]').forEach((chip) => {
            chip.addEventListener('click', () => {
              const sampleId = chip.getAttribute('data-modal-sample');
              if (this.input) this.input.value = sampleId;
              this.openShipment(sampleId);
            });
          });
        }
      }

      this.openModal();
    }

    renderShipmentHtml(shipment) {
      const milestonesHtml = shipment.milestones
        .map((m) => {
          const stateClass =
            m.state === 'completed'
              ? 'is-completed'
              : m.state === 'current'
              ? 'is-current'
              : '';
          return `
            <div class="trace-milestone ${stateClass}">
              <div class="trace-milestone__time">${m.time}</div>
              <div class="trace-milestone__title">${m.title}</div>
              <div class="trace-milestone__detail">${m.detail}</div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="trace-status-banner">
          <div class="trace-status-banner__badge">
            <span class="live-dot" aria-hidden="true"></span>
            <span>${shipment.statusLabel}</span>
          </div>
          <span class="mono-tag">PROGRESS: ${shipment.progress}%</span>
        </div>

        <div class="trace-progress-bar" aria-label="Tiến độ hành trình ${shipment.progress}%">
          <div class="trace-progress-bar__fill" style="width: ${shipment.progress}%"></div>
        </div>

        <div class="trace-meta-grid">
          <div class="trace-meta-cell">
            <span class="mono-tag">PHƯƠNG THỨC</span>
            <span class="trace-meta-cell__val">${shipment.mode}</span>
          </div>
          <div class="trace-meta-cell">
            <span class="mono-tag">TUYẾN VẬN HÀNH</span>
            <span class="trace-meta-cell__val">${shipment.route}</span>
          </div>
          <div class="trace-meta-cell">
            <span class="mono-tag">PHƯƠNG TIỆN / TÀU</span>
            <span class="trace-meta-cell__val">${shipment.carrier}</span>
          </div>
          <div class="trace-meta-cell">
            <span class="mono-tag">SỐ CONTAINER / AWB</span>
            <span class="trace-meta-cell__val">${shipment.containerNo}</span>
          </div>
          <div class="trace-meta-cell">
            <span class="mono-tag">TỌA ĐỘ HIỆN TẠI</span>
            <span class="trace-meta-cell__val">${shipment.coords}</span>
          </div>
          <div class="trace-meta-cell">
            <span class="mono-tag">HẢI QUAN &amp; DỰ KIẾN ĐẾN</span>
            <span class="trace-meta-cell__val">${shipment.customsStatus} • ${shipment.eta}</span>
          </div>
        </div>

        <div class="trace-meta-cell" style="border: 1px solid var(--hairline-dark);">
          <span class="mono-tag">CẢM BIẾN IOT &amp; NIÊM PHONG</span>
          <span class="trace-meta-cell__val">${shipment.telemetryNote}</span>
        </div>

        <div>
          <div class="mono-tag" style="margin-bottom: 1rem;">NHẬT KÝ 4 MỐC HÀNH TRÌNH</div>
          <div class="trace-milestones">
            ${milestonesHtml}
          </div>
        </div>
      `;
    }

    renderNotFoundHtml(code) {
      return `
        <div class="trace-not-found">
          <span class="mono-tag text-accent">STATUS 404 // KHÔNG TÌM THẤY DỮ LIỆU</span>
          <h3 style="font-family: var(--font-display); font-size: 1.25rem;">
            Mã vận đơn "${escapeHtml(code)}" chưa tồn tại trên hệ thống mô phỏng
          </h3>
          <p style="font-size: 0.92rem; color: var(--text-muted);">
            Vui lòng kiểm tra lại ký tự hoặc chọn một trong 3 mã vận đơn thực tế dưới đây để xem hành trình chi tiết:
          </p>
          <div class="tracking-bar__chips" style="margin-top: 0.4rem;">
            <button type="button" class="sample-chip" data-modal-sample="VTX-884920">VTX-884920 (Ocean)</button>
            <button type="button" class="sample-chip" data-modal-sample="VTX-202699">VTX-202699 (Air)</button>
            <button type="button" class="sample-chip" data-modal-sample="VTX-104582">VTX-104582 (Multimodal)</button>
          </div>
        </div>
      `;
    }

    openModal() {
      if (!this.modal) return;
      this.lastFocusedEl = document.activeElement;
      this.modal.classList.add('is-open');
      this.modal.setAttribute('aria-hidden', 'false');
      if (this.onModalToggle) this.onModalToggle(true);
      if (this.closeBtn) {
        setTimeout(() => this.closeBtn.focus(), 60);
      }
    }

    closeModal() {
      if (!this.modal) return;
      this.modal.classList.remove('is-open');
      this.modal.setAttribute('aria-hidden', 'true');
      if (this.onModalToggle) this.onModalToggle(false);
      if (this.lastFocusedEl && typeof this.lastFocusedEl.focus === 'function') {
        this.lastFocusedEl.focus();
      }
    }
  }

  class RateEstimatorAndSignature {
    constructor(toast) {
      this.toast = toast;

      // Estimator state & elements
      this.state = {
        mode: 'sea',
        route: 'SGN-SIN',
        weight: 1250,
        volume: 4.5,
        totalUsd: 0,
        transit: '',
      };

      this.modeBtns = document.querySelectorAll('.mode-btn');
      this.routeSelect = document.getElementById('quoteRoute');
      this.weightInput = document.getElementById('quoteWeight');
      this.weightRange = document.getElementById('quoteWeightRange');
      this.volumeInput = document.getElementById('quoteVolume');
      this.volumeRange = document.getElementById('quoteVolumeRange');

      this.totalEl = document.getElementById('quoteTotalUsd');
      this.transitEl = document.getElementById('quoteTransitTime');
      this.baseEl = document.getElementById('quoteBaseCost');
      this.fuelEl = document.getElementById('quoteFuelCost');
      this.handlingEl = document.getElementById('quoteHandlingCost');
      this.noteEl = document.getElementById('quoteChargeableNote');

      // E-Waybill summary elements
      this.ewaybillCard = document.getElementById('ewaybillCard');
      this.draftIdEl = document.getElementById('ewaybillDraftId');
      this.summaryRouteEl = document.getElementById('summaryRoute');
      this.summaryModeEl = document.getElementById('summaryMode');
      this.summaryLoadEl = document.getElementById('summaryLoad');
      this.summaryPriceEl = document.getElementById('summaryPrice');
      this.shipperNameEl = document.getElementById('shipperName');
      this.shipperEmailEl = document.getElementById('shipperEmail');

      // Signature canvas elements
      this.sigBox = document.getElementById('signatureBox');
      this.sigHint = document.getElementById('signatureHint');
      this.sigCanvas = document.getElementById('signatureCanvas');
      this.clearBtn = document.getElementById('clearSignatureBtn');
      this.submitBtn = document.getElementById('submitQuoteBtn');

      this.sigCtx = this.sigCanvas ? this.sigCanvas.getContext('2d') : null;
      this.isDrawing = false;
      this.hasSignature = false;
      this.lastPoint = null;

      this.initEstimator();
      this.initSignaturePad();
    }

    initEstimator() {
      this.modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.getAttribute('data-mode');
          if (!mode) return;
          this.state.mode = mode;
          this.modeBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-selected', active);
            b.setAttribute('aria-checked', String(active));
          });
          this.recalculate();
        });
      });

      if (this.routeSelect) {
        this.routeSelect.addEventListener('change', (e) => {
          this.state.route = e.target.value;
          this.recalculate();
        });
      }

      const syncWeight = (raw) => {
        const val = Math.max(10, Math.min(100000, Number(raw) || 10));
        this.state.weight = val;
        if (this.weightInput) this.weightInput.value = val;
        if (this.weightRange) this.weightRange.value = Math.min(25000, val);
        this.recalculate();
      };

      const syncVolume = (raw) => {
        const val = Math.max(0.1, Math.min(500, Number(raw) || 0.1));
        this.state.volume = val;
        if (this.volumeInput) this.volumeInput.value = val;
        if (this.volumeRange) this.volumeRange.value = Math.min(68, val);
        this.recalculate();
      };

      if (this.weightInput) {
        this.weightInput.addEventListener('input', (e) => syncWeight(e.target.value));
      }
      if (this.weightRange) {
        this.weightRange.addEventListener('input', (e) => syncWeight(e.target.value));
      }
      if (this.volumeInput) {
        this.volumeInput.addEventListener('input', (e) => syncVolume(e.target.value));
      }
      if (this.volumeRange) {
        this.volumeRange.addEventListener('input', (e) => syncVolume(e.target.value));
      }

      this.recalculate();
    }

    recalculate() {
      const routeData = TARIFF_TABLE[this.state.route] || TARIFF_TABLE['SGN-SIN'];
      const modeSpec = routeData[this.state.mode] || routeData.sea;

      const weight = this.state.weight;
      const volume = this.state.volume;

      let baseFreight = 0;
      let chargeableLabel = '';

      if (this.state.mode === 'sea') {
        const revenueTons = Math.max(volume, weight / 1000);
        // FCL container tier optimization for >= 22 CBM
        const discountFactor = revenueTons >= 22 ? 0.84 : 1;
        baseFreight = Math.max(modeSpec.minCharge, revenueTons * modeSpec.basePerRt * discountFactor);
        chargeableLabel =
          revenueTons >= 22
            ? `Tải quy đổi: ${revenueTons.toFixed(1)} RT (Áp dụng ưu đãi FCL -16%)`
            : `Tải quy đổi Đường biển: ${revenueTons.toFixed(2)} RT (1 RT = max 1 CBM / 1,000 kg)`;
      } else if (this.state.mode === 'air') {
        const volumetricKg = volume * 167;
        const chargeableKg = Math.max(weight, volumetricKg);
        const tierDiscount = chargeableKg >= 1000 ? 0.9 : 1;
        baseFreight = Math.max(modeSpec.minCharge, chargeableKg * modeSpec.basePerKg * tierDiscount);
        chargeableLabel = `Trọng lượng tính cước Hàng không: ${Math.round(chargeableKg).toLocaleString('en-US')} kg (1 CBM = 167 kg)`;
      } else {
        const eqKg = Math.max(weight, volume * 333);
        baseFreight = Math.max(modeSpec.minCharge, eqKg * modeSpec.basePerEqKg);
        chargeableLabel = `Tải quy đổi Đa phương thức: ${Math.round(eqKg).toLocaleString('en-US')} kg (1 CBM = 333 kg)`;
      }

      const fuelCost = Math.round(baseFreight * modeSpec.fuelRate);
      const handlingCost = modeSpec.handling;
      const roundedBase = Math.round(baseFreight);
      const total = roundedBase + fuelCost + handlingCost;

      this.state.totalUsd = total;
      this.state.transit = modeSpec.transit;

      const fmt = (num) => `$${num.toLocaleString('en-US')}`;

      if (this.totalEl) this.totalEl.textContent = fmt(total);
      if (this.transitEl) this.transitEl.textContent = modeSpec.transit;
      if (this.baseEl) this.baseEl.textContent = fmt(roundedBase);
      if (this.fuelEl) this.fuelEl.textContent = fmt(fuelCost);
      if (this.handlingEl) this.handlingEl.textContent = fmt(handlingCost);
      if (this.noteEl) this.noteEl.textContent = chargeableLabel;

      // Sync E-Waybill live strip
      if (this.summaryRouteEl) this.summaryRouteEl.textContent = routeData.label;
      if (this.summaryModeEl) this.summaryModeEl.textContent = MODE_LABELS[this.state.mode];
      if (this.summaryLoadEl) {
        this.summaryLoadEl.textContent = `${weight.toLocaleString('en-US')} KG / ${volume} CBM`;
      }
      if (this.summaryPriceEl) this.summaryPriceEl.textContent = `${fmt(total)} USD`;
    }

    initSignaturePad() {
      if (!this.sigCanvas || !this.sigCtx) return;

      this.resizeSignatureCanvas();
      window.addEventListener('resize', () => this.resizeSignatureCanvas(), { passive: true });

      const getCanvasPoint = (e) => {
        const rect = this.sigCanvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          t: performance.now(),
        };
      };

      this.sigCanvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.sigCanvas.width === 0) this.resizeSignatureCanvas();
        this.sigCanvas.setPointerCapture(e.pointerId);
        this.isDrawing = true;
        this.lastPoint = getCanvasPoint(e);

        this.sigCtx.beginPath();
        this.sigCtx.arc(this.lastPoint.x, this.lastPoint.y, 1.35, 0, Math.PI * 2);
        this.sigCtx.fillStyle = '#0F172A';
        this.sigCtx.fill();

        this.markSigned();
      });

      this.sigCanvas.addEventListener('pointermove', (e) => {
        if (!this.isDrawing || !this.lastPoint) return;
        const pt = getCanvasPoint(e);
        const dx = pt.x - this.lastPoint.x;
        const dy = pt.y - this.lastPoint.y;
        const dist = Math.hypot(dx, dy);
        const dt = Math.max(1, pt.t - this.lastPoint.t);
        const speed = dist / dt;

        // Subtle pressure-like stroke variation in fountain ink
        const lineWidth = Math.max(1.5, Math.min(3.4, 3.0 - speed * 0.65));

        this.sigCtx.beginPath();
        this.sigCtx.moveTo(this.lastPoint.x, this.lastPoint.y);
        const midX = (this.lastPoint.x + pt.x) * 0.5;
        const midY = (this.lastPoint.y + pt.y) * 0.5;
        this.sigCtx.quadraticCurveTo(this.lastPoint.x, this.lastPoint.y, midX, midY);
        this.sigCtx.lineTo(pt.x, pt.y);
        this.sigCtx.strokeStyle = '#0F172A';
        this.sigCtx.lineWidth = lineWidth;
        this.sigCtx.lineCap = 'round';
        this.sigCtx.lineJoin = 'round';
        this.sigCtx.stroke();

        this.lastPoint = pt;
      });

      const endStroke = () => {
        this.isDrawing = false;
        this.lastPoint = null;
      };

      this.sigCanvas.addEventListener('pointerup', endStroke);
      this.sigCanvas.addEventListener('pointercancel', endStroke);

      // Physical Brushed-Titanium Pass cursor sheen & gentle 3D tilt (Desktop fine pointer)
      if (this.ewaybillCard && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        this.ewaybillCard.addEventListener(
          'pointermove',
          (e) => {
            const rect = this.ewaybillCard.getBoundingClientRect();
            const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
            const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
            this.ewaybillCard.style.setProperty('--mx', `${px.toFixed(1)}%`);
            this.ewaybillCard.style.setProperty('--my', `${py.toFixed(1)}%`);

            const tag = e.target.tagName;
            if (this.isDrawing || tag === 'CANVAS' || tag === 'INPUT') {
              this.ewaybillCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
              return;
            }
            const rotY = ((px - 50) / 50) * 3.5;
            const rotX = -((py - 50) / 50) * 3.5;
            this.ewaybillCard.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
          },
          { passive: true }
        );

        this.ewaybillCard.addEventListener('pointerleave', () => {
          this.ewaybillCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
      }

      if (this.clearBtn) {
        this.clearBtn.addEventListener('click', () => this.clearSignature());
      }

      if (this.submitBtn) {
        this.submitBtn.addEventListener('click', () => this.handleSubmitQuote());
      }
    }

    resizeSignatureCanvas() {
      if (!this.sigCanvas || !this.sigCtx) return;
      const wrap = this.sigCanvas.parentElement;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Snapshot existing ink before resize if already signed
      let snapshot = null;
      if (this.hasSignature && this.sigCanvas.width > 0 && this.sigCanvas.height > 0) {
        snapshot = this.sigCanvas.toDataURL();
      }

      this.sigCanvas.width = Math.floor(rect.width * dpr);
      this.sigCanvas.height = Math.floor(rect.height * dpr);
      this.sigCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (snapshot) {
        const img = new Image();
        img.onload = () => {
          this.sigCtx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = snapshot;
      }
    }

    markSigned() {
      if (this.hasSignature) return;
      this.hasSignature = true;
      if (this.sigBox) {
        this.sigBox.classList.add('is-signed');
        this.sigBox.classList.remove('is-invalid');
      }
      if (this.sigHint) {
        this.sigHint.textContent = 'Đã xác thực nét ký ✓';
      }
    }

    clearSignature() {
      if (!this.sigCanvas || !this.sigCtx) return;
      const rect = this.sigCanvas.getBoundingClientRect();
      this.sigCtx.clearRect(0, 0, rect.width, rect.height);
      this.hasSignature = false;
      if (this.sigBox) {
        this.sigBox.classList.remove('is-signed', 'is-invalid');
      }
      if (this.sigHint) {
        this.sigHint.textContent = 'Ký trực tiếp bên dưới';
      }
      if (this.ewaybillCard) {
        this.ewaybillCard.classList.remove('is-confirmed');
      }
    }

    handleSubmitQuote() {
      if (!this.hasSignature) {
        if (this.sigBox) this.sigBox.classList.add('is-invalid');
        this.toast.show(
          'THIẾU CHỮ KÝ ĐIỆN TỬ',
          'Vui lòng ký tay trực tiếp vào khung E-Waybill trước khi xác nhận gửi báo giá.'
        );
        return;
      }

      const refNum = `VTX-RFQ-${Math.floor(100000 + Math.random() * 899999)}`;
      const company = (this.shipperNameEl && this.shipperNameEl.value.trim()) || 'Quý đối tác';
      const routeData = TARIFF_TABLE[this.state.route] || TARIFF_TABLE['SGN-SIN'];

      if (this.draftIdEl) {
        this.draftIdEl.textContent = refNum;
      }
      if (this.ewaybillCard) {
        this.ewaybillCard.classList.add('is-confirmed');
      }

      this.toast.show(
        `HỒ SƠ ${refNum} ĐÃ ĐƯỢC PHÁT HÀNH`,
        `Đã tiếp nhận yêu cầu từ ${company} • Tuyến ${routeData.label} (${MODE_LABELS[this.state.mode]}) — Chi phí ước tính $${this.state.totalUsd.toLocaleString('en-US')} USD.`
      );
    }
  }

  global.VortexApp = global.VortexApp || {};
  global.VortexApp.MOCK_SHIPMENTS = MOCK_SHIPMENTS;
  global.VortexApp.ToastNotifier = ToastNotifier;
  global.VortexApp.TrackingManager = TrackingManager;
  global.VortexApp.RateEstimatorAndSignature = RateEstimatorAndSignature;
})(window);
