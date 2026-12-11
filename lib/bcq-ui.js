/*!
 * Becquerel UI for Vue3 v3.17.0
 * @martin.ivanov.brandcompete/bcq-ui
 * (c) 2026 brandcompete GmbH - https://brandcompete.com/
 * Docs: https://bcq-ui.brandcompete.com/
 * Released under the MIT License
 */
import { resolveComponent, openBlock, createBlock, normalizeClass, withCtx, renderSlot, createVNode, createTextVNode, toDisplayString, createElementBlock, Fragment, renderList, createCommentVNode, createElementVNode, resolveDirective, withDirectives, normalizeStyle, withModifiers, mergeProps, createSlots, vShow, resolveDynamicComponent, Teleport, Transition, toRaw, normalizeProps, guardReactiveProps, h, camelize } from "vue";
const setAspectRatio = (el, binding) => {
  el.style.aspectRatio = binding && binding.value ? binding.value : "";
};
const AspectRatio = {
  mounted: setAspectRatio,
  updated: setAspectRatio
};
const Blur = {
  mounted(element, binding) {
    Blur.blur(element, binding.value);
  },
  updated(element, binding) {
    Blur.blur(element, binding.value);
  },
  blur(element, value) {
    if (!value) {
      value = {
        blurred: true
      };
    }
    const style = {
      filter: value.blurred ? `blur(${value.blur || 5}px)` : "none",
      opacity: value.blurred ? value.opacity || 0.5 : 1,
      userSelect: value.blurred ? "none" : "unset",
      pointerEvents: value.blurred ? "none" : "unset"
    };
    Object.keys(style).forEach((item) => {
      element.style[item] = style[item];
    });
  }
};
const cssClass$1 = "bc-default-btn";
const DefaultBtn = {
  mounted(element) {
    document.querySelectorAll(`.${cssClass$1}`).forEach((element2) => {
      element2.classList.remove(cssClass$1);
    });
    element.focus();
    element.classList.add(cssClass$1);
    DefaultBtn.bind(element);
  },
  bind(element) {
    const classList = element.classList;
    element.addEventListener("focus", () => {
      classList.add(cssClass$1);
    });
    element.addEventListener("blur", () => {
      classList.remove(cssClass$1);
    });
  }
};
const setGradientText = (el, binding) => {
  const props = binding.value;
  if (props) {
    el.style.backgroundImage = `linear-gradient(${(props.tilt || 45) + "deg"}, ${props.colors.join(",")})`;
    el.style["-webkit-background-clip"] = "text";
    el.style["-webkit-text-fill-color"] = "transparent";
    el.style["background-clip"] = "text";
    el.style["text-fill-color"] = "transparent";
  }
};
const GradientText = {
  mounted: setGradientText,
  // a changed value (colors, tilt) restyles the text
  updated(el, binding) {
    if (JSON.stringify(binding.value) !== JSON.stringify(binding.oldValue)) {
      setGradientText(el, binding);
    }
  }
};
const Intersect = {
  mounted(element, binding) {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }
    const value = binding.value || {};
    const options = {
      root: value.root || null,
      rootMargin: value.rootMargin || "0px",
      scrollMargin: value.scrollMargin || "0px",
      // 0 is a valid threshold
      threshold: value.threshold !== void 0 ? value.threshold : 1
    };
    const watcher = new IntersectionObserver((entries, observer) => {
      const isIntersecting = entries.some((entry) => entry.isIntersecting);
      const current = element._bcIntersect && element._bcIntersect.value;
      if (current && current.onIntersect) {
        current.onIntersect({
          entries,
          observer,
          isIntersecting,
          element
        });
      }
    }, options);
    element._bcIntersect = {
      watcher,
      value
    };
    watcher.observe(element);
  },
  updated(element, binding) {
    if (element._bcIntersect) {
      element._bcIntersect.value = binding.value || {};
    }
  },
  unmounted(element) {
    if (element._bcIntersect) {
      element._bcIntersect.watcher.disconnect();
      delete element._bcIntersect;
    }
  }
};
const LiquidGlass = {
  mounted(element, binding) {
    const baseCss = "bc-liquid-glass";
    const config = binding.value || {
      background: "rgba(255, 255, 255, .05)"
    };
    element.classList.add(baseCss);
    Object.keys(config).forEach((item) => {
      element.style[item] = config[item];
    });
  }
};
const body = document.querySelector("body");
const cssClass = "overflow-hidden";
let locks = 0;
const ScrollLock = {
  mounted() {
    locks++;
    body.classList.add(cssClass);
  },
  beforeUnmount() {
    locks = Math.max(0, locks - 1);
    if (!locks) {
      body.classList.remove(cssClass);
    }
  }
};
const Tooltip = {
  mounted(el, binding) {
    let props = binding.value;
    if (typeof binding.value === "string") {
      props = {
        text: binding.value,
        position: "top"
      };
    }
    if (props) {
      el.classList.add("bcq-tooltip", `bcq-tooltip-${props.position || "top"}`);
      el.setAttribute("data-tooltip", props.text);
    }
  }
};
const Resize = {
  mounted(el, binding) {
    const callback = binding.value;
    const options = { passive: true };
    window.addEventListener("resize", callback, options);
    el._onResize = { callback, options };
    if (!binding.modifiers || !binding.modifiers.quiet) {
      callback();
    }
  },
  updated(el, binding) {
    if (el._onResize && binding.value !== el._onResize.callback) {
      const { callback, options } = el._onResize;
      window.removeEventListener("resize", callback, options);
      window.addEventListener("resize", binding.value, options);
      el._onResize.callback = binding.value;
    }
  },
  unmounted(el) {
    if (el._onResize) {
      const { callback, options } = el._onResize;
      window.removeEventListener("resize", callback, options);
      delete el._onResize;
    }
  }
};
const Ripple = {
  mounted(el, binding) {
    const props = {
      event: "mousedown",
      transition: 600
    };
    setProps(Object.keys(binding.modifiers), props);
    el.addEventListener(props.event, (event) => {
      rippler(event, el, binding.value);
    });
    const bg = binding.value || Ripple.color || "rgba(0, 0, 0, 0.2)";
    const zIndex = Ripple.zIndex || "9999";
    function rippler(event, el2) {
      const target = el2;
      const targetBorder = parseInt(getComputedStyle(target).borderWidth.replace("px", ""));
      const rect = target.getBoundingClientRect();
      const left = rect.left;
      const top = rect.top;
      const width = target.offsetWidth;
      const height = target.offsetHeight;
      const dx = event.clientX - left;
      const dy = event.clientY - top;
      const maxX = Math.max(dx, width - dx);
      const maxY = Math.max(dy, height - dy);
      const style = window.getComputedStyle(target);
      const radius = Math.sqrt(maxX * maxX + maxY * maxY);
      const border = targetBorder > 0 ? targetBorder : 0;
      const ripple = document.createElement("div");
      const rippleContainer = document.createElement("div");
      rippleContainer.className = "ripple-container";
      ripple.className = "ripple";
      ripple.style.marginTop = "0";
      ripple.style.marginLeft = "0";
      ripple.style.width = "1px";
      ripple.style.height = "1px";
      ripple.style.transition = "all " + props.transition + "ms cubic-bezier(0.4, 0, 0.2, 1)";
      ripple.style.borderRadius = "50%";
      ripple.style.pointerEvents = "none";
      ripple.style.position = "relative";
      ripple.style.zIndex = zIndex;
      ripple.style.backgroundColor = bg;
      rippleContainer.style.position = "absolute";
      rippleContainer.style.left = 0 - border + "px";
      rippleContainer.style.top = 0 - border + "px";
      rippleContainer.style.height = "0";
      rippleContainer.style.width = "0";
      rippleContainer.style.pointerEvents = "none";
      rippleContainer.style.overflow = "hidden";
      const storedTargetPosition = target.style.position.length > 0 ? target.style.position : getComputedStyle(target).position;
      if (storedTargetPosition !== "relative") {
        target.style.position = "relative";
      }
      rippleContainer.appendChild(ripple);
      target.appendChild(rippleContainer);
      ripple.style.marginLeft = dx + "px";
      ripple.style.marginTop = dy + "px";
      rippleContainer.style.width = width + "px";
      rippleContainer.style.height = height + "px";
      rippleContainer.style.borderTopLeftRadius = style.borderTopLeftRadius;
      rippleContainer.style.borderTopRightRadius = style.borderTopRightRadius;
      rippleContainer.style.borderBottomLeftRadius = style.borderBottomLeftRadius;
      rippleContainer.style.borderBottomRightRadius = style.borderBottomRightRadius;
      rippleContainer.style.direction = "ltr";
      setTimeout(() => {
        ripple.style.width = radius * 2 + "px";
        ripple.style.height = radius * 2 + "px";
        ripple.style.marginLeft = dx - radius + "px";
        ripple.style.marginTop = dy - radius + "px";
      }, 0);
      function clearRipple() {
        setTimeout(() => {
          ripple.style.backgroundColor = "rgba(0, 0, 0, 0)";
        }, 250);
        setTimeout(() => {
          rippleContainer.parentNode.removeChild(rippleContainer);
        }, 850);
        el2.removeEventListener("mouseup", clearRipple, false);
        setTimeout(() => {
          let clearPosition = true;
          for (let i = 0; i < target.childNodes.length; i++) {
            if (target.childNodes[i].className === "ripple-container") {
              clearPosition = false;
            }
          }
          if (clearPosition) {
            if (storedTargetPosition !== "static") {
              target.style.position = storedTargetPosition;
            } else {
              target.style.position = "";
            }
          }
        }, props.transition + 250);
      }
      if (event.type === "mousedown") {
        el2.addEventListener("mouseup", clearRipple, false);
      } else {
        clearRipple();
      }
    }
  }
};
function setProps(modifiers, props) {
  modifiers.forEach((item) => {
    if (isNaN(Number(item))) {
      props.event = item;
    } else {
      props.transition = item;
    }
  });
}
const BcUi = {
  install(Vue, opts = {}) {
    if (this.installed) {
      return;
    }
    Vue.directive("aspect-ratio", AspectRatio);
    Vue.directive("blur", Blur);
    Vue.directive("default-btn", DefaultBtn);
    Vue.directive("gradient-text", GradientText);
    Vue.directive("intersect", Intersect);
    Vue.directive("liquid-glass", LiquidGlass);
    Vue.directive("scroll-lock", ScrollLock);
    Vue.directive("tooltip", Tooltip);
    Vue.directive("resize", Resize);
    Vue.directive("ripple", Ripple);
    if (opts.components) {
      Object.keys(opts.components).forEach((key) => {
        const c = opts.components[key];
        if (c !== BcUi) {
          Vue.use(c);
        }
      });
    }
    this.installed = true;
  }
};
const methods = {
  methods: {
    gcd(a, b) {
      return b ? this.gcd(b, a % b) : a;
    },
    calculateAspectRatio(width, height) {
      const divisor = this.gcd(width, height);
      return width / divisor + "/" + height / divisor;
    },
    percentage(partial, total) {
      return 100 * partial / total;
    },
    awaitForElement(selector) {
      return new Promise((resolve) => {
        if (document.querySelector(selector)) {
          return resolve(document.querySelector(selector));
        }
        const observer = new MutationObserver((mutations) => {
          if (document.querySelector(selector)) {
            observer.disconnect();
            resolve(document.querySelector(selector));
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
      });
    },
    componentBaseCss(name = "", additionalCssClasses = []) {
      return `bc-${name}${additionalCssClasses.length ? " " + additionalCssClasses.join(" ") : ""}`;
    },
    uuid() {
      return "10000000-1000-4000-8000-100000000000".replace(
        /[018]/g,
        (c) => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
      );
    },
    makeUiColorVariant(color, variant) {
      return `bg-${color}-${variant}`;
    },
    makeUiLightnessColor(color, lightness) {
      return `text-${color}${lightness ? "-" + lightness : ""}`;
    },
    makeFontSize(size = "sm") {
      return `text-${size}`;
    },
    makeBorderRadius(roundness = "sm") {
      return `border-round-${roundness}`;
    },
    makeElevation(elevation = "sm") {
      return `shadow-${elevation}`;
    },
    makeFontWeight(weight) {
      return `font-${weight}`;
    },
    sleep(milliseconds = 1e3) {
      return new Promise((resolve) => setTimeout(resolve, milliseconds));
    },
    makeAnimation(animation = "pulse") {
      return `animate-${animation}`;
    },
    makeOpacity(opacity) {
      return `opacity-${opacity}`;
    },
    makeXAlign(align) {
      return `text-${align}`;
    }
  }
};
const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};
const _sfc_main$1F = {
  name: "BcApp",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("app")
    };
  },
  computed: {
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.dark ? `${baseCss}-theme-dark` : null
      ];
    }
  },
  props: {
    dark: {
      type: Boolean,
      default: true
    },
    colors: {
      type: Object,
      default() {
        return {
          "red": "#f44336",
          "pink": "#e91e63",
          "purple": "#9c27b0",
          "deep-purple": "#673ab7",
          "indigo": "#3f51b5",
          "blue": "#2196f3",
          "light-blue": "#03a9f4",
          "cyan": "#00bcd4",
          "teal": "#009688",
          "green": "#4caf50",
          "light-green": "#8bc34a",
          "lime": "#cddc39",
          "yellow": "#ffeb3b",
          "amber": "#ffc107",
          "orange": "#ff9800",
          "deep-orange": "#ff5722",
          "brown": "#795548",
          "blue-grey": "#607d8b",
          "grey": "#9e9e9e"
        };
      }
    }
  }
};
function _sfc_render$1D(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  const _component_bc_brand_color = resolveComponent("bc-brand-color");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default"),
      createVNode(_component_bc_reactive_style, null, {
        default: withCtx(() => [
          createTextVNode(" :root { color-scheme: " + toDisplayString($props.dark ? "dark" : "light") + "; } body, .bc-app" + toDisplayString($props.dark ? ".bc-app-theme-dark" : "") + " { background: " + toDisplayString($props.dark ? "var(--bg-theme-dark)" : "var(--bg-theme-light)") + "; color: " + toDisplayString($props.dark ? "var(--text-theme-dark)" : "var(--text-theme-light)") + "; } .bc-app .text-white, .bc-app .text-white-500 { color: var(--white); } .bc-app .bg-white, .bc-app .bg-white-500 { background: var(--white); } .bc-app .border-white, .bc-app .border-white-500 { border-color: var(--white); } .bc-app .text-black, .bc-app .text-black-500 { color: var(--black); } .bc-app .bg-black, .bc-app .bg-black-500 { background: var(--black); } .bc-app .border-black, .bc-app .border-black-500 { border-color: var(--black); } ", 1)
        ]),
        _: 1
      }),
      (openBlock(true), createElementBlock(Fragment, null, renderList($props.colors, (hex, name) => {
        return openBlock(), createBlock(_component_bc_brand_color, {
          name,
          hex
        }, null, 8, ["name", "hex"]);
      }), 256))
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcApp = /* @__PURE__ */ _export_sfc(_sfc_main$1F, [["render", _sfc_render$1D]]);
BcApp.install = (Vue) => {
  Vue.component(BcApp.name, BcApp);
};
const ALERT_COLORS = [
  "caution",
  "danger"
];
const DEFAULT_LABELS$u = {
  dismiss: "Close"
};
const _sfc_main$1E = {
  name: "BcAlert",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("alert")
    };
  },
  emits: [
    "update:visible"
  ],
  props: {
    color: {
      type: String,
      default: "primary"
    },
    dismissible: {
      type: Boolean,
      default: true
    },
    dismissIcon: {
      type: String,
      default: "close-circle-outline"
    },
    elevation: {
      type: String,
      default: "md"
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    padding: {
      type: Array,
      default: ["p-1"]
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "sm"
    },
    unselectable: {
      type: Boolean,
      default: true
    },
    variant: {
      type: String,
      default: "outline"
    },
    visible: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    liveRole() {
      return ALERT_COLORS.includes(this.color) ? "alert" : "status";
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$u,
        ...this.labels
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.unselectable ? "select-none" : null,
        `text-${this.size}`,
        `shadow-${this.elevation}`,
        `border-round-${this.roundness}`,
        `bg-${this.color}-${this.variant}`
      ];
    }
  },
  methods: {
    dismiss() {
      this.$emit("update:visible", false);
    }
  }
};
const _hoisted_1$N = ["title", "aria-label"];
function _sfc_render$1C(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return $props.visible ? (openBlock(), createBlock(_component_bc_container, {
    key: 0,
    role: $options.liveRole,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, {
        role: "none",
        "y-align": "middle"
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              $props.icon ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                class: normalizeClass([`${$data.baseCss}-icon-cell`, $props.padding]),
                "x-align": "center"
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_icon, {
                    name: $props.icon,
                    provider: $props.iconProvider
                  }, null, 8, ["name", "provider"])
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass([$props.padding]),
                "x-align": "left"
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_container, {
                    class: normalizeClass([!$props.icon || !$props.dismissible ? "px-1" : null])
                  }, {
                    default: withCtx(() => [
                      renderSlot(_ctx.$slots, "default")
                    ]),
                    _: 3
                  }, 8, ["class"])
                ]),
                _: 3
              }, 8, ["class"]),
              $props.dismissible ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                class: normalizeClass([`${$data.baseCss}-icon-cell`, $props.padding]),
                "x-align": "center"
              }, {
                default: withCtx(() => [
                  createElementVNode("button", {
                    type: "button",
                    title: $options.currentLabels.dismiss,
                    "aria-label": $options.currentLabels.dismiss,
                    class: normalizeClass([`${$data.baseCss}-dismiss`, "cursor-pointer"]),
                    onClick: _cache[0] || (_cache[0] = (...args) => $options.dismiss && $options.dismiss(...args))
                  }, [
                    createVNode(_component_bc_icon, {
                      name: $props.dismissIcon,
                      provider: $props.iconProvider
                    }, null, 8, ["name", "provider"])
                  ], 10, _hoisted_1$N)
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 3
          })
        ]),
        _: 3
      })
    ]),
    _: 3
  }, 8, ["role", "class"])) : createCommentVNode("", true);
}
const ComponentTemplate$4 = /* @__PURE__ */ _export_sfc(_sfc_main$1E, [["render", _sfc_render$1C]]);
ComponentTemplate$4.install = (Vue) => {
  Vue.component(ComponentTemplate$4.name, ComponentTemplate$4);
};
const _sfc_main$1D = {
  name: "BcAmbientImage",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("ambient-image")
    };
  },
  computed: {
    lazyImageCssClasses() {
      return [
        this.makeBorderRadius(this.roundness),
        "relative"
      ];
    },
    componentStyle() {
      return {
        width: this.width
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeBorderRadius(this.roundness)
      ];
    },
    innerWrapperCssClasses() {
      return [
        "relative"
      ];
    },
    innerWrapperStyles() {
      return {
        padding: `${this.spread}px`
      };
    },
    ambienceClasses() {
      return [
        "top-0",
        "right-0",
        "bottom-0",
        "left-0",
        "absolute"
      ];
    },
    ambienceStyles() {
      return {
        filter: `blur(${this.blur}px) opacity(${this.opacity})`,
        background: `url("${this.src}") no-repeat center/${this.backgroundSize}`
      };
    }
  },
  props: {
    aspectRatio: {
      type: String,
      default: "4/3"
    },
    backgroundSize: {
      type: String,
      default: "cover"
    },
    block: {
      type: Boolean,
      default: true
    },
    blur: {
      type: Number,
      default: 14
    },
    errorIcon: {
      type: String,
      default: "image-broken-variant"
    },
    height: {
      type: String
    },
    href: {
      type: String
    },
    loadingIcon: {
      type: String,
      default: "loading"
    },
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    iconsSize: {
      default: "3xl"
    },
    opacity: {
      type: Number,
      default: 0.9
    },
    options: {
      type: Object,
      default() {
        return {
          root: null,
          rootMargin: "0px",
          scrollMargin: "0px",
          threshold: 1
        };
      }
    },
    roundness: {
      type: String,
      default: "xl"
    },
    spread: {
      type: Number,
      default: 14
    },
    src: {
      type: String,
      required: true
    },
    tag: {
      type: String,
      default: "figure"
    },
    to: {
      type: String
    },
    width: {
      type: String
    }
  }
};
function _sfc_render$1B(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_lazy_image = resolveComponent("bc-lazy-image");
  const _directive_aspect_ratio = resolveDirective("aspect-ratio");
  return withDirectives((openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    href: $props.href,
    tag: $props.tag,
    to: $props.to,
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      withDirectives((openBlock(), createBlock(_component_bc_container, {
        class: normalizeClass($options.innerWrapperCssClasses),
        style: normalizeStyle($options.innerWrapperStyles)
      }, {
        default: withCtx(() => [
          withDirectives(createVNode(_component_bc_container, {
            style: normalizeStyle($options.ambienceStyles),
            class: normalizeClass($options.ambienceClasses)
          }, null, 8, ["style", "class"]), [
            [_directive_aspect_ratio, $props.aspectRatio]
          ]),
          createVNode(_component_bc_lazy_image, {
            onLoad: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("load", $event)),
            onError: _cache[1] || (_cache[1] = ($event) => _ctx.$emit("error", $event)),
            class: normalizeClass($options.lazyImageCssClasses),
            "aspect-ratio": $props.aspectRatio,
            "background-size": $props.backgroundSize,
            "error-icon": $props.errorIcon,
            height: $props.height,
            "loading-icon": $props.loadingIcon,
            "icons-size": $props.iconsSize,
            options: $props.options,
            "icons-provider": $props.iconsProvider,
            src: $props.src
          }, null, 8, ["class", "aspect-ratio", "background-size", "error-icon", "height", "loading-icon", "icons-size", "options", "icons-provider", "src"])
        ]),
        _: 1
      }, 8, ["class", "style"])), [
        [_directive_aspect_ratio, $props.aspectRatio]
      ])
    ]),
    _: 1
  }, 8, ["class", "href", "tag", "to", "style"])), [
    [_directive_aspect_ratio, $props.aspectRatio]
  ]);
}
const BcAmbientImage = /* @__PURE__ */ _export_sfc(_sfc_main$1D, [["render", _sfc_render$1B]]);
BcAmbientImage.install = (Vue) => {
  Vue.component(BcAmbientImage.name, BcAmbientImage);
};
const _sfc_main$1C = {
  name: "BcAsyncForm",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("async-form")
    };
  },
  emits: [
    "submit",
    "reset"
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null
      ];
    }
  },
  props: {
    acceptCharset: {
      type: String
    },
    action: {
      type: String
    },
    autocomplete: {
      type: String,
      default: "on",
      validator: (value) => {
        return [
          "on",
          "off"
        ].includes(value);
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    enctype: {
      type: String,
      default: "application/x-www-form-urlencoded",
      validator: (value) => {
        return [
          "text/plain",
          "application/x-www-form-urlencoded",
          "multipart/form-data"
        ].includes(value);
      }
    },
    inert: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    formData: {
      type: Object,
      required: true,
      default() {
        return {};
      }
    },
    method: {
      type: String,
      default: "GET"
    }
  },
  methods: {
    onSubmit() {
      this.$emit("submit", this.formData);
    },
    onReset() {
      this.$emit("reset", this.formData);
    }
  }
};
const _hoisted_1$M = ["method", "action", "name", "enctype", "accept-charset", "autocomplete"];
function _sfc_render$1A(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert
  }, {
    default: withCtx(() => [
      createElementVNode("form", {
        onSubmit: _cache[0] || (_cache[0] = withModifiers((...args) => $options.onSubmit && $options.onSubmit(...args), ["prevent"])),
        onReset: _cache[1] || (_cache[1] = withModifiers((...args) => $options.onReset && $options.onReset(...args), ["prevent"])),
        class: normalizeClass([`${$data.baseCss}-form`]),
        method: $props.method.toLowerCase(),
        action: $props.action,
        name: $props.name,
        enctype: $props.enctype,
        "accept-charset": $props.acceptCharset,
        autocomplete: $props.autocomplete
      }, [
        _ctx.$slots["top"] ? (openBlock(), createBlock(_component_bc_container, {
          key: 0,
          class: normalizeClass([`${$data.baseCss}-form-slot-top`])
        }, {
          default: withCtx(() => [
            renderSlot(_ctx.$slots, "top")
          ]),
          _: 3
        }, 8, ["class"])) : createCommentVNode("", true),
        createVNode(_component_bc_container, {
          class: normalizeClass([`${$data.baseCss}-form-content`])
        }, {
          default: withCtx(() => [
            renderSlot(_ctx.$slots, "default")
          ]),
          _: 3
        }, 8, ["class"]),
        _ctx.$slots["bottom"] ? (openBlock(), createBlock(_component_bc_container, {
          key: 1,
          class: normalizeClass([`${$data.baseCss}-form-slot-bottom`])
        }, {
          default: withCtx(() => [
            renderSlot(_ctx.$slots, "bottom")
          ]),
          _: 3
        }, 8, ["class"])) : createCommentVNode("", true)
      ], 42, _hoisted_1$M)
    ]),
    _: 3
  }, 8, ["class", "inert"]);
}
const BcAsyncForm = /* @__PURE__ */ _export_sfc(_sfc_main$1C, [["render", _sfc_render$1A]]);
BcAsyncForm.install = (Vue) => {
  Vue.component(BcAsyncForm.name, BcAsyncForm);
};
const WORD_CHAR = /[\p{L}\p{N}]/u;
const fold = (text) => {
  const chars = Array.from(String(text === void 0 || text === null ? "" : text));
  let folded = "";
  const map = [];
  chars.forEach((char, index) => {
    const plain = char.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    folded += plain;
    plain.split("").forEach(() => map.push(index));
  });
  return {
    chars,
    text: folded,
    map
  };
};
const toTerms = (query) => fold(query).text.split(/\s+/).filter((term) => term);
const isWordStart = (text, index) => index === 0 || !WORD_CHAR.test(text[index - 1]);
const findTerm = (text, term) => {
  let index = text.indexOf(term);
  const first = index;
  while (index > -1) {
    if (isWordStart(text, index)) {
      return {
        index,
        score: index === 0 ? 100 : 80
      };
    }
    index = text.indexOf(term, index + 1);
  }
  return first > -1 ? { index: first, score: 60 } : null;
};
const findSubsequence = (text, term) => {
  const positions = [];
  let from = 0;
  const found = term.split("").every((char) => {
    const index = text.indexOf(char, from);
    if (index === -1) {
      return false;
    }
    positions.push(index);
    from = index + 1;
    return true;
  });
  return found ? positions : null;
};
const matchItem = (item, terms, fuzzy) => {
  const label = fold(item.label);
  const keywords = Array.isArray(item.keywords) ? item.keywords.join(" ") : item.keywords;
  const other = fold([keywords, item.group, item.description].filter((text) => text).join(" ")).text;
  const marks = /* @__PURE__ */ new Set();
  let score = 0;
  const matched = terms.every((term) => {
    const found = findTerm(label.text, term);
    if (found) {
      score += found.score;
      Array.from({ length: term.length }, (value, offset) => found.index + offset).forEach((index) => marks.add(label.map[index]));
      return true;
    }
    if (other.includes(term)) {
      score += 30;
      return true;
    }
    const positions = fuzzy ? findSubsequence(label.text, term) : null;
    if (positions) {
      const spread = positions[positions.length - 1] - positions[0] - positions.length + 1;
      score += Math.max(1, 20 - spread);
      positions.forEach((index) => marks.add(label.map[index]));
      return true;
    }
    return false;
  });
  return matched ? { score, marks } : null;
};
const toSegments = (label, marks) => {
  const segments = [];
  fold(label).chars.forEach((char, index) => {
    const match = marks.has(index);
    const last = segments[segments.length - 1];
    if (last && last.match === match) {
      last.text += char;
    } else {
      segments.push({ text: char, match });
    }
  });
  return segments;
};
const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "");
const MODIFIERS = ["mod", "ctrl", "meta", "alt", "shift"];
const parseShortcut = (shortcut) => {
  const parts = String(shortcut).toLowerCase().split("+").map((part) => part.trim()).filter((part) => part);
  const has = (name) => parts.includes(name);
  return {
    key: parts.filter((part) => !MODIFIERS.includes(part)).pop() || "",
    ctrl: has("ctrl") || has("mod") && !IS_MAC,
    meta: has("meta") || has("mod") && IS_MAC,
    alt: has("alt"),
    shift: has("shift")
  };
};
const matchesShortcut = ($event, parsed) => {
  if (!parsed.key || !$event.key) {
    return false;
  }
  const key = $event.key.toLowerCase();
  const code = ($event.code || "").toLowerCase();
  const keyMatches = key === parsed.key || code === `key${parsed.key}` || code === `digit${parsed.key}`;
  return keyMatches && $event.ctrlKey === parsed.ctrl && $event.metaKey === parsed.meta && $event.altKey === parsed.alt && $event.shiftKey === parsed.shift;
};
const KEY_NAMES = {
  enter: "↵",
  escape: "Esc",
  esc: "Esc",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  backspace: "⌫",
  delete: "Del",
  tab: "Tab",
  space: "Space"
};
const MODIFIER_NAMES = IS_MAC ? { mod: "⌘", meta: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧" } : { mod: "Ctrl", meta: "Win", ctrl: "Ctrl", alt: "Alt", shift: "Shift" };
const shortcutKeys = (shortcut) => {
  if (!shortcut) {
    return [];
  }
  return String(shortcut).split("+").map((part) => part.trim()).filter((part) => part).map((part) => {
    const name = part.toLowerCase();
    if (MODIFIER_NAMES[name]) {
      return MODIFIER_NAMES[name];
    }
    if (KEY_NAMES[name]) {
      return KEY_NAMES[name];
    }
    return part.length === 1 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1);
  });
};
const DEFAULT_LABELS$t = {
  suggestions: "Suggestions",
  loading: "Loading…",
  noResults: "No results",
  // announced to screen readers; {count} is replaced with the number of suggestions
  result: "1 suggestion",
  results: "{count} suggestions"
};
const _sfc_main$1B = {
  name: "BcAutocomplete",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-autocomplete-${this.uuid()}`,
      baseCss: this.componentBaseCss("autocomplete"),
      // the field's text, mirroring v-model:value (updated on emitting, so it also works without v-model)
      currentValue: this.value || "",
      // the text at the last change event
      committedValue: this.value || "",
      // the label of the last picked suggestion (without free-text, leaving the field goes back to it)
      selectedLabel: this.value || "",
      isOpen: false,
      // the keyboard's active option (an index into results), -1 for none
      activeIndex: -1,
      // load-items: the latest results, whether a request runs, and the number of the latest one (older answers are dropped)
      loadedItems: [],
      isFetching: false,
      requestCount: 0,
      // the query the shown results belong to (no "no results" before the first search of a query)
      searchedQuery: null,
      debounceTimer: null
    };
  },
  emits: [
    "update:value",
    "change",
    "select",
    "search",
    "error"
  ],
  watch: {
    // a value set from outside is taken as it is, without searching or a change event
    value(value) {
      const text = value || "";
      if (text !== this.currentValue) {
        this.currentValue = text;
        this.committedValue = text;
        this.selectedLabel = text;
      }
    },
    results() {
      this.resetActive();
    },
    isPanelVisible() {
      this.syncInputAttributes();
    },
    activeIndex() {
      this.syncInputAttributes();
      this.$nextTick(this.scrollToActive);
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? ["block", "w-full"] : ["inline-block", "align-middle"]
      ];
    },
    componentStyle() {
      return {
        width: this.block ? null : this.width
      };
    },
    panelCssClasses() {
      return [
        // the popover is teleported out of .bc-autocomplete: its styles hang on this class
        `${this.baseCss}-panel`,
        `text-${this.size}`
      ];
    },
    currentPopoverProps() {
      return {
        placement: this.placement,
        offset: 4,
        matchAnchorWidth: true,
        roundness: this.roundness,
        ...this.popoverProps
      };
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$t,
        ...this.labels
      };
    },
    listId() {
      return `${this.id}-list`;
    },
    isInteractive() {
      return !this.disabled && !this.inert && !this.readonly;
    },
    isLoading() {
      return this.loading || this.isFetching;
    },
    isLongEnough() {
      return this.currentValue.trim().length >= this.minChars;
    },
    // with load-items the loaded suggestions, otherwise the items prop
    sourceItems() {
      return this.loadItems ? this.loadedItems : this.items;
    },
    // { key, item, label, disabled, segments }: filtered (unless filter is false or the items are loaded), the best
    // matches first, cut at max-results
    results() {
      if (!this.isLongEnough) {
        return [];
      }
      const query = this.currentValue.trim();
      const terms = toTerms(query);
      const builtIn = this.filter === true && !this.loadItems;
      let results = [];
      this.sourceItems.forEach((item, index) => {
        const label = this.itemText(item);
        const match = terms.length ? matchItem({ label }, terms, false) : null;
        if (typeof this.filter === "function" && !this.filter(item, query)) {
          return;
        }
        if (builtIn && terms.length && !match) {
          return;
        }
        results.push({
          key: `${index}-${label}`,
          item,
          label,
          disabled: Boolean(item && typeof item === "object" && item.disabled),
          score: match ? match.score : 0,
          segments: this.highlight && match ? toSegments(label, match.marks) : [{ text: label, match: false }]
        });
      });
      if (builtIn && terms.length) {
        results = results.map((result, index) => ({ result, index })).sort((a, b) => b.result.score - a.result.score || a.index - b.index).map((entry) => entry.result);
      }
      return this.maxResults > 0 ? results.slice(0, this.maxResults) : results;
    },
    showNoResults() {
      return !this.isLoading && !this.results.length && this.isLongEnough && this.searchedQuery === this.currentValue.trim();
    },
    isPanelVisible() {
      return this.isOpen && this.isInteractive && this.isLongEnough && (this.results.length > 0 || this.isLoading || this.showNoResults);
    },
    statusText() {
      if (!this.isPanelVisible) {
        return "";
      }
      if (this.isLoading && !this.results.length) {
        return this.currentLabels.loading;
      }
      if (this.showNoResults) {
        return this.currentLabels.noResults;
      }
      const count = this.results.length;
      return count === 1 ? this.currentLabels.result : this.currentLabels.results.replace("{count}", count);
    }
  },
  props: {
    autoSelectFirst: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: true
    },
    clearable: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "primary"
    },
    debounce: {
      type: Number,
      default: 250
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    filter: {
      type: [
        Boolean,
        Function
      ],
      default: true
    },
    freeText: {
      type: Boolean,
      default: true
    },
    highlight: {
      type: Boolean,
      default: true
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    itemText: {
      type: Function,
      default(item) {
        if (item && typeof item === "object") {
          return String(item.label ?? item.text ?? item.value ?? "");
        }
        return item === void 0 || item === null ? "" : String(item);
      }
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    loadItems: {
      type: Function
    },
    loading: {
      type: Boolean,
      default: false
    },
    maxResults: {
      type: Number,
      default: 10
    },
    minChars: {
      type: Number,
      default: 1
    },
    name: {
      type: String
    },
    placeholder: {
      type: String
    },
    placement: {
      type: String,
      default: "bottom-start"
    },
    popoverProps: {
      type: Object,
      default() {
        return {};
      }
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "sm"
    },
    textFieldProps: {
      type: Object,
      default() {
        return {};
      }
    },
    value: {
      type: String
    },
    visibleItems: {
      type: Number,
      default: 6
    },
    width: {
      type: String
    }
  },
  mounted() {
    this.syncInputAttributes();
  },
  beforeUnmount() {
    clearTimeout(this.debounceTimer);
  },
  methods: {
    getInput() {
      const field = this.$refs.field;
      return field ? field.$refs.input : null;
    },
    optionId(index) {
      return `${this.id}-option-${index}`;
    },
    // the text field doesn't pass attributes to its input: the WAI-ARIA combobox (list autocomplete) attributes
    syncInputAttributes() {
      const input = this.getInput();
      if (!input) {
        return;
      }
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-autocomplete", "list");
      input.setAttribute("aria-expanded", this.isPanelVisible ? "true" : "false");
      input.setAttribute("aria-controls", this.listId);
      if (this.isPanelVisible && this.activeIndex > -1) {
        input.setAttribute("aria-activedescendant", this.optionId(this.activeIndex));
      } else {
        input.removeAttribute("aria-activedescendant");
      }
    },
    isEnabled(index) {
      const result = this.results[index];
      return Boolean(result) && !result.disabled;
    },
    // the next enabled option from index in direction (1 or -1), wrapping around; -1 if none
    nextEnabledIndex(index, direction) {
      const count = this.results.length;
      for (let step = 1; step <= count; step++) {
        const candidate = ((index + direction * step) % count + count) % count;
        if (this.isEnabled(candidate)) {
          return candidate;
        }
      }
      return -1;
    },
    resetActive() {
      this.activeIndex = this.autoSelectFirst ? this.nextEnabledIndex(-1, 1) : -1;
    },
    onOptionHover(index) {
      if (this.isEnabled(index)) {
        this.activeIndex = index;
      }
    },
    // the active option scrolled into the list's view (not scrollIntoView, which would scroll the page)
    scrollToActive() {
      const list = this.$refs.list;
      const option = list && this.activeIndex > -1 ? list.children[this.activeIndex] : null;
      if (!option) {
        return;
      }
      if (option.offsetTop < list.scrollTop) {
        list.scrollTop = option.offsetTop;
      } else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
      }
    },
    setText(text) {
      if (text !== this.currentValue) {
        this.currentValue = text;
        this.$emit("update:value", text);
      }
    },
    emitChange() {
      if (this.currentValue !== this.committedValue) {
        this.committedValue = this.currentValue;
        this.$emit("change", this.currentValue);
      }
    },
    onInput(text) {
      if (text === null) {
        this.clear();
        return;
      }
      this.setText(text);
      this.isOpen = true;
      this.scheduleSearch();
    },
    // after debounce ms without typing: the search event, and load-items when given
    scheduleSearch() {
      clearTimeout(this.debounceTimer);
      if (!this.isLongEnough) {
        this.requestCount++;
        this.isFetching = false;
        return;
      }
      if (this.loadItems) {
        this.isFetching = true;
      }
      this.debounceTimer = setTimeout(this.runSearch, this.debounce);
    },
    runSearch() {
      clearTimeout(this.debounceTimer);
      const query = this.currentValue.trim();
      this.$emit("search", query);
      if (!this.loadItems) {
        this.searchedQuery = query;
        return;
      }
      const request = ++this.requestCount;
      this.isFetching = true;
      Promise.resolve().then(() => this.loadItems(query)).then((items) => {
        if (request === this.requestCount) {
          this.loadedItems = Array.isArray(items) ? items : [];
        }
      }).catch((error) => {
        if (request === this.requestCount) {
          this.loadedItems = [];
          this.$emit("error", error);
        }
      }).then(() => {
        if (request === this.requestCount) {
          this.isFetching = false;
          this.searchedQuery = query;
        }
      });
    },
    onKeyDown($event) {
      if (!this.isInteractive) {
        return;
      }
      const key = $event.key;
      if (key === "ArrowDown" || key === "ArrowUp") {
        $event.preventDefault();
        if (!this.isPanelVisible) {
          this.open();
          return;
        }
        this.activeIndex = this.nextEnabledIndex(this.activeIndex === -1 && key === "ArrowUp" ? 0 : this.activeIndex, key === "ArrowDown" ? 1 : -1);
      } else if (key === "Enter") {
        if (this.isPanelVisible && this.activeIndex > -1) {
          $event.preventDefault();
          this.selectResult(this.activeIndex);
        } else {
          this.commit();
          this.close();
        }
      } else if (key === "Escape") {
        if (this.isPanelVisible) {
          $event.preventDefault();
          this.close();
        }
      }
    },
    // pressing the field (not its icons) opens the suggestions
    onPointerDown($event) {
      if (!this.isInteractive || $event.target.closest(".bc-icon, button")) {
        return;
      }
      if ($event.target.closest(".bc-text-field-wrapper")) {
        this.open();
      }
    },
    onFocusOut($event) {
      const target = $event.relatedTarget;
      if (target && this.$el.contains(target)) {
        return;
      }
      this.commit();
      this.close();
    },
    onPopoverVisible(visible) {
      if (!visible) {
        this.close();
      }
    },
    // Enter or leaving the field: without free-text, the text must be a suggestion's label, otherwise it goes back
    commit() {
      if (!this.freeText) {
        const text = fold(this.currentValue.trim()).text;
        const match = text ? this.sourceItems.find((item) => fold(this.itemText(item)).text === text) : null;
        if (match) {
          if (this.itemText(match) !== this.selectedLabel || this.currentValue !== this.selectedLabel) {
            this.pick(match);
          }
          this.emitChange();
          return;
        }
        this.setText(text ? this.selectedLabel : "");
        if (!text) {
          this.selectedLabel = "";
        }
      }
      this.emitChange();
    },
    pick(item) {
      const label = this.itemText(item);
      this.selectedLabel = label;
      this.setText(label);
      this.$emit("select", item);
      this.emitChange();
    },
    selectResult(index) {
      if (!this.isEnabled(index)) {
        return;
      }
      this.pick(this.results[index].item);
      this.close();
      this.focus();
    },
    // public: shows the suggestions (searching first if they aren't there yet)
    open() {
      if (!this.isInteractive) {
        return;
      }
      this.isOpen = true;
      if (this.isLongEnough && this.searchedQuery !== this.currentValue.trim() && !this.isFetching) {
        this.runSearch();
      }
    },
    // public
    close() {
      this.isOpen = false;
      this.activeIndex = -1;
    },
    // public: searches again now, without waiting for the debounce
    refresh() {
      if (this.isLongEnough) {
        this.runSearch();
      }
    },
    // public
    clear() {
      this.selectedLabel = "";
      this.setText("");
      this.emitChange();
      this.close();
      this.focus();
    },
    // public: focuses the text field
    focus() {
      const input = this.getInput();
      if (input) {
        input.focus({ preventScroll: true });
      }
    }
  }
};
const _hoisted_1$L = ["textContent"];
const _hoisted_2$m = ["id", "aria-label"];
const _hoisted_3$g = ["id", "aria-selected", "aria-disabled", "onClick", "onMousemove"];
const _hoisted_4$b = {
  class: /* @__PURE__ */ normalizeClass(["truncate"])
};
function _sfc_render$1z(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_popover = resolveComponent("bc-popover");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    id: $data.id,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle),
    onPointerdown: $options.onPointerDown,
    onFocusout: $options.onFocusOut
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_text_field, mergeProps({ ref: "field" }, $props.textFieldProps, {
        value: $data.currentValue,
        label: $props.label,
        hint: $props.hint,
        placeholder: $props.placeholder,
        clearable: $props.clearable,
        error: $props.error,
        name: $props.name,
        "icon-left": $props.icon,
        "icon-provider": $props.iconProvider,
        disabled: $props.disabled,
        inert: $props.inert,
        readonly: $props.readonly,
        size: $props.size,
        roundness: $props.roundness,
        "labels-uppercase": $props.labelsUppercase,
        block: true,
        autocomplete: "off",
        "onUpdate:value": $options.onInput,
        onKeydown: $options.onKeyDown
      }), createSlots({ _: 2 }, [
        $options.isLoading ? {
          name: "right",
          fn: withCtx(() => [
            createVNode(_component_bc_icon, {
              name: "loading",
              provider: $props.iconProvider,
              size: 1.2,
              class: normalizeClass(["animate-spin", "mx-1", `${$data.baseCss}-spinner`])
            }, null, 8, ["provider", "class"])
          ]),
          key: "0"
        } : void 0
      ]), 1040, ["value", "label", "hint", "placeholder", "clearable", "error", "name", "icon-left", "icon-provider", "disabled", "inert", "readonly", "size", "roundness", "labels-uppercase", "onUpdate:value", "onKeydown"]),
      createElementVNode("span", {
        role: "status",
        class: normalizeClass(["sr-only"]),
        textContent: toDisplayString($options.statusText)
      }, null, 8, _hoisted_1$L),
      createVNode(_component_bc_popover, mergeProps({ ref: "popover" }, $options.currentPopoverProps, {
        visible: $options.isPanelVisible,
        anchor: `#${$data.id} .bc-text-field-wrapper`,
        disabled: !$options.isInteractive,
        class: $options.panelCssClasses,
        style: { "--bc-autocomplete-visible-items": $props.visibleItems },
        trigger: "manual",
        "onUpdate:visible": $options.onPopoverVisible
      }), {
        default: withCtx(() => [
          withDirectives(createElementVNode("div", {
            ref: "list",
            role: "listbox",
            id: $options.listId,
            "aria-label": $props.label || $options.currentLabels.suggestions,
            class: normalizeClass([`${$data.baseCss}-list`])
          }, [
            (openBlock(true), createElementBlock(Fragment, null, renderList($options.results, (result, index) => {
              return openBlock(), createElementBlock("div", {
                key: result.key,
                role: "option",
                id: $options.optionId(index),
                "aria-selected": index === $data.activeIndex ? "true" : "false",
                "aria-disabled": result.disabled ? "true" : null,
                class: normalizeClass([`${$data.baseCss}-option`, index === $data.activeIndex ? [`${$data.baseCss}-option-active`, _ctx.makeUiColorVariant($props.color, "soft")] : null, result.disabled ? "disabled" : null]),
                onPointerdown: _cache[0] || (_cache[0] = withModifiers(() => {
                }, ["prevent"])),
                onClick: ($event) => $options.selectResult(index),
                onMousemove: ($event) => $options.onOptionHover(index)
              }, [
                renderSlot(_ctx.$slots, "item", {
                  item: result.item,
                  label: result.label,
                  segments: result.segments,
                  active: index === $data.activeIndex,
                  index
                }, () => [
                  createElementVNode("span", _hoisted_4$b, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(result.segments, (segment, part) => {
                      return openBlock(), createElementBlock("span", {
                        key: part,
                        class: normalizeClass([segment.match ? `${$data.baseCss}-match` : null])
                      }, toDisplayString(segment.text), 3);
                    }), 128))
                  ])
                ])
              ], 42, _hoisted_3$g);
            }), 128))
          ], 10, _hoisted_2$m), [
            [vShow, $options.results.length]
          ]),
          $options.isLoading && !$options.results.length ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: normalizeClass([`${$data.baseCss}-message`, "opacity-70"])
          }, [
            renderSlot(_ctx.$slots, "loading", {}, () => [
              createTextVNode(toDisplayString($options.currentLabels.loading), 1)
            ])
          ], 2)) : $options.showNoResults ? (openBlock(), createElementBlock("div", {
            key: 1,
            class: normalizeClass([`${$data.baseCss}-message`, "opacity-70"])
          }, [
            renderSlot(_ctx.$slots, "no-results", { query: $data.currentValue }, () => [
              createTextVNode(toDisplayString($options.currentLabels.noResults), 1)
            ])
          ], 2)) : createCommentVNode("", true)
        ]),
        _: 3
      }, 16, ["visible", "anchor", "disabled", "class", "style", "onUpdate:visible"])
    ]),
    _: 3
  }, 8, ["id", "class", "style", "onPointerdown", "onFocusout"]);
}
const BcAutocomplete = /* @__PURE__ */ _export_sfc(_sfc_main$1B, [["render", _sfc_render$1z]]);
BcAutocomplete.install = (Vue) => {
  Vue.component(BcAutocomplete.name, BcAutocomplete);
};
const _sfc_main$1A = {
  name: "BcAvatar",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("avatar")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeFontSize(this.fontSize),
        this.makeFontWeight(this.fontWeight),
        this.makeElevation(this.elevation),
        this.tile ? null : "border-round-full",
        this.block ? null : ["align-middle"],
        "select-none",
        "text-center",
        "overflow-hidden"
      ];
    },
    style() {
      const size = this.size;
      const borderWidth = this.borderWidth;
      this.src;
      return {
        width: size,
        lineHeight: size,
        outlineOffset: `-${borderWidth}px`,
        // background: src ? `url("${src}") no-repeat center/cover` : null,
        outlineWidth: `${borderWidth}px`
      };
    },
    iconStyle() {
      const lineHeight = this.size;
      return {
        lineHeight,
        fontSize: "inherit",
        verticalAlign: "unset",
        height: lineHeight
      };
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    borderWidth: {
      type: Number,
      default: 2
    },
    color: {
      type: String,
      default: "secondary"
    },
    elevation: {
      type: String,
      default: "md"
    },
    fontSize: {
      type: String,
      default: "md"
    },
    fontWeight: {
      type: String,
      default: "semibold"
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String
    },
    size: {
      type: String,
      default: "48px"
    },
    src: {
      type: String
    },
    tile: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: "outline"
    }
  }
};
function _sfc_render$1y(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_lazy_image = resolveComponent("bc-lazy-image");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  const _directive_aspect_ratio = resolveDirective("aspect-ratio");
  return withDirectives((openBlock(), createBlock(_component_bc_container, {
    display: $props.block ? "block" : "inline-block",
    style: normalizeStyle($options.style),
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $props.src ? (openBlock(), createBlock(_component_bc_lazy_image, {
        key: 0,
        src: $props.src,
        width: $props.size,
        height: $props.size
      }, null, 8, ["src", "width", "height"])) : createCommentVNode("", true),
      $props.icon ? (openBlock(), createBlock(_component_bc_icon, {
        key: 1,
        provider: $props.iconProvider,
        name: $props.icon,
        style: normalizeStyle($options.iconStyle)
      }, null, 8, ["provider", "name", "style"])) : renderSlot(_ctx.$slots, "default", {}, void 0, void 0, 2)
    ]),
    _: 3
  }, 8, ["display", "style", "class"])), [
    [_directive_aspect_ratio, 1 / 1]
  ]);
}
const BcAvatar = /* @__PURE__ */ _export_sfc(_sfc_main$1A, [["render", _sfc_render$1y]]);
BcAvatar.install = (Vue) => {
  Vue.component(BcAvatar.name, BcAvatar);
};
const _sfc_main$1z = {
  name: "BcAvatarGroup",
  mixins: [
    methods
  ],
  data() {
    return {
      id: this.uuid(),
      hiddenAvatars: 0,
      baseCss: this.componentBaseCss("avatar-group")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        "select-none"
      ];
    },
    avatarsLength() {
      return this.$el.querySelectorAll(".bc-avatar:not(.bc-avatar-group-limit)").length;
    }
  },
  watch: {
    limit() {
      this.setLimit();
    }
  },
  props: {
    gap: {
      type: Number,
      default: -12
    },
    limit: {
      type: Number,
      default: 0
    },
    limitColor: {
      type: String,
      default: "secondary"
    },
    limitElevation: {
      type: String,
      default: "md"
    },
    limitFontWeight: {
      type: String,
      default: "normal"
    },
    limitFontSize: {
      type: String,
      default: "sm"
    },
    limitLabel: {
      type: Function,
      default(value) {
        return `+${value}`;
      }
    },
    limitSize: {
      type: String,
      default: "48px"
    },
    limitTile: {
      type: Boolean,
      default: false
    },
    limitVariant: {
      type: String,
      default: "outline"
    }
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.setLimit();
    },
    getAvatars() {
      return this.$el.querySelectorAll(".bc-avatar:not(.bc-avatar-group-limit)");
    },
    getLimitAvatar() {
      return this.$el.querySelector(".bc-avatar-group-limit");
    },
    // limit 0: every avatar, no "+" avatar; otherwise the first limit avatars, plus the "+" avatar for the rest
    setLimit() {
      const avatars = this.getAvatars();
      const limitAvatar = this.getLimitAvatar();
      const limit = this.limit > 0 ? this.limit : avatars.length;
      const hidden = "hidden";
      this.hiddenAvatars = Math.max(avatars.length - limit, 0);
      avatars.forEach((avatar, index) => {
        avatar.classList[index < limit ? "remove" : "add"](hidden);
      });
      limitAvatar.classList[this.hiddenAvatars > 0 ? "remove" : "add"](hidden);
    }
  }
};
function _sfc_render$1x(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_avatar = resolveComponent("bc-avatar");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    "data-avatar-group-id": $data.id
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default"),
      createVNode(_component_bc_avatar, {
        tile: $props.limitTile,
        size: $props.limitSize,
        elevation: $props.limitElevation,
        color: $props.limitColor,
        variant: $props.limitVariant,
        "font-size": $props.limitFontSize,
        "font-weight": $props.limitFontWeight,
        class: normalizeClass([`${$data.baseCss}-limit`, $data.hiddenAvatars > 0 ? null : "hidden"])
      }, {
        default: withCtx(() => [
          createTextVNode(toDisplayString($props.limitLabel($data.hiddenAvatars)), 1)
        ]),
        _: 1
      }, 8, ["tile", "size", "elevation", "color", "variant", "font-size", "font-weight", "class"]),
      createVNode(_component_bc_reactive_style, null, {
        default: withCtx(() => [
          createTextVNode(" ." + toDisplayString($data.baseCss) + '[data-avatar-group-id="' + toDisplayString($data.id) + '"] .bc-avatar { margin-left: ' + toDisplayString($props.gap) + "px; } ", 1)
        ]),
        _: 1
      })
    ]),
    _: 3
  }, 8, ["class", "data-avatar-group-id"]);
}
const BcAvatarGroup = /* @__PURE__ */ _export_sfc(_sfc_main$1z, [["render", _sfc_render$1x]]);
BcAvatarGroup.install = (Vue) => {
  Vue.component(BcAvatarGroup.name, BcAvatarGroup);
};
const _sfc_main$1y = {
  name: "BcBadge",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("badge")
    };
  },
  emits: [
    "update:visible"
  ],
  computed: {
    getValue() {
      return this.value.toString();
    },
    componentCssClasses() {
      return [
        this.baseCss
      ];
    },
    placementCssClasses() {
      const placement = this.placement;
      const offset = this.offset;
      return placement.split("-").map((item) => {
        return item;
      }).map((item) => {
        return `${item}-0`;
      }).concat([placement.indexOf("top") > -1 ? `-mt-${offset}` : `-mb-${offset}`]).concat([placement.indexOf("right") > -1 ? `-mr-${offset}` : `-ml-${offset}`]);
    },
    valueCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-value`,
        `${baseCss}-${this.placement}`,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeBorderRadius(this.roundness),
        this.placementCssClasses,
        "absolute",
        "text-xs",
        "justify-content-center",
        "align-content-center",
        "select-none",
        "pointer-events-none"
      ];
    }
  },
  props: {
    color: {
      type: String,
      default: "danger"
    },
    fontWeight: {
      type: String,
      default: "bold"
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    offset: {
      type: Number,
      default: 2
    },
    placement: {
      type: String,
      default: "top-right",
      validator: (value) => {
        return [
          "top-left",
          "top-right",
          "bottom-left",
          "bottom-right"
        ].includes(value);
      }
    },
    roundness: {
      type: String,
      default: "full"
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    variant: {
      type: String,
      default: "solid"
    },
    visible: {
      type: Boolean,
      default: true
    }
  }
};
const _hoisted_1$K = ["textContent"];
function _sfc_render$1w(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    display: "inline-block",
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_container, {
        display: "inline-block",
        class: normalizeClass([$props.visible ? "relative" : null])
      }, {
        default: withCtx(() => [
          $props.visible ? (openBlock(), createBlock(_component_bc_container, {
            key: 0,
            display: "flex",
            class: normalizeClass($options.valueCssClasses)
          }, {
            default: withCtx(() => [
              !$props.icon ? (openBlock(), createElementBlock("span", {
                key: 0,
                textContent: toDisplayString($options.getValue),
                class: normalizeClass(["h-full", _ctx.makeFontWeight(this.fontWeight)])
              }, null, 10, _hoisted_1$K)) : (openBlock(), createBlock(_component_bc_icon, {
                key: 1,
                name: $props.icon,
                provider: $props.iconProvider
              }, null, 8, ["name", "provider"]))
            ]),
            _: 1
          }, 8, ["class"])) : createCommentVNode("", true),
          renderSlot(_ctx.$slots, "default")
        ]),
        _: 3
      }, 8, ["class"])
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcBadge = /* @__PURE__ */ _export_sfc(_sfc_main$1y, [["render", _sfc_render$1w]]);
BcBadge.install = (Vue) => {
  Vue.component(BcBadge.name, BcBadge);
};
const _sfc_main$1x = {
  name: "BcBanner",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("banner")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.padding,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        this.makeFontSize(this.size)
      ];
    }
  },
  emits: [
    "update:visible"
  ],
  props: {
    color: {
      type: String,
      default: "primary"
    },
    dismissible: {
      type: Boolean
    },
    dismissIcon: {
      type: String,
      default: "close"
    },
    elevation: {
      type: String,
      default: "none"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    padding: {
      type: Array,
      default() {
        return [
          "p-2"
        ];
      }
    },
    roundness: {
      type: String,
      default: "none"
    },
    size: {
      type: String,
      default: "lg"
    },
    variant: {
      type: String,
      default: "solid"
    },
    visible: {
      type: Boolean
    },
    xAlign: {
      type: String,
      default: "center"
    }
  },
  methods: {
    dismiss() {
      this.$emit("update:visible", false);
    }
  }
};
function _sfc_render$1v(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_container = resolveComponent("bc-container");
  return $props.visible ? (openBlock(), createBlock(_component_bc_container, {
    key: 0,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, { "y-align": "middle" }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, null, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_cell, {
                "full-width": "",
                "x-align": $props.xAlign
              }, {
                default: withCtx(() => [
                  renderSlot(_ctx.$slots, "default")
                ]),
                _: 3
              }, 8, ["x-align"]),
              $props.dismissible ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                "x-align": "center",
                class: normalizeClass([`${$data.baseCss}-icon-cell`, $props.padding])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_icon, {
                    onClick: $options.dismiss,
                    name: $props.dismissIcon,
                    provider: $props.iconProvider,
                    class: normalizeClass(["cursor-pointer"])
                  }, null, 8, ["onClick", "name", "provider"])
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 3
          })
        ]),
        _: 3
      })
    ]),
    _: 3
  }, 8, ["class"])) : createCommentVNode("", true);
}
const BcBanner = /* @__PURE__ */ _export_sfc(_sfc_main$1x, [["render", _sfc_render$1v]]);
BcBanner.install = (Vue) => {
  Vue.component(BcBanner.name, BcBanner);
};
const DEFAULT_LABELS$s = {
  navigation: "Main navigation"
};
const SCROLL_THRESHOLD = 8;
const _sfc_main$1w = {
  name: "BcBottomNavigation",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("bottom-navigation"),
      hidden: false,
      lastScroll: 0,
      scrollElement: null
    };
  },
  emits: [
    "update:value",
    "select"
  ],
  watch: {
    hideOnScroll() {
      this.bindScroll();
    },
    scrollTarget() {
      this.bindScroll();
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$s,
        ...this.labels
      };
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.fixed ? `${baseCss}-fixed` : "relative",
        this.hidden ? `${baseCss}-hidden` : null,
        this.border ? `${baseCss}-border` : null,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        "block",
        "w-full",
        "select-none"
      ];
    },
    componentStyle() {
      return {
        height: this.height,
        "--bc-bottom-navigation-height": this.height,
        "--bc-bottom-navigation-max-item-width": this.maxItemWidth,
        zIndex: this.fixed ? this.zIndex : null
      };
    },
    router() {
      return this.useRouter ? this.$.appContext.config.globalProperties.$router || null : null;
    },
    // the value decides; without one (or no item with it), the item whose "to" matches the route (the longest match)
    activeIndex() {
      const byValue = this.value === void 0 || this.value === null ? -1 : this.items.findIndex((item) => item.value === this.value);
      if (byValue > -1 || !this.router) {
        return byValue;
      }
      const path = this.router.currentRoute.value.path;
      let best = -1;
      let bestLength = -1;
      this.items.forEach((item, index) => {
        if (!item.to) {
          return;
        }
        const target = this.router.resolve(item.to).path;
        const matches = target === path || target !== "/" && path.startsWith(`${target.replace(/\/$/, "")}/`);
        if (matches && target.length > bestLength) {
          best = index;
          bestLength = target.length;
        }
      });
      return best;
    }
  },
  props: {
    badgeColor: {
      type: String,
      default: "danger"
    },
    border: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: "primary"
    },
    elevation: {
      type: String,
      default: "none"
    },
    fixed: {
      type: Boolean,
      default: false
    },
    height: {
      type: String,
      default: "64px"
    },
    hideOnScroll: {
      type: Boolean,
      default: false
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconSize: {
      type: String,
      default: "xl"
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    labelVisibility: {
      type: String,
      default: "always"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    maxItemWidth: {
      type: String,
      default: "168px"
    },
    roundness: {
      type: String,
      default: "none"
    },
    scrollTarget: {
      type: String
    },
    useRouter: {
      type: Boolean,
      default: true
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    variant: {
      type: String,
      default: "soft"
    },
    zIndex: {
      type: Number,
      default: 900
    }
  },
  mounted() {
    this.bindScroll();
  },
  unmounted() {
    this.unbindScroll();
  },
  methods: {
    itemTag(item) {
      return item.href || item.to ? "a" : "button";
    },
    itemHref(item) {
      if (item.href) {
        return item.href;
      }
      return this.router ? this.router.resolve(item.to).href : item.to;
    },
    itemIcon(item, index) {
      return index === this.activeIndex && item.activeIcon ? item.activeIcon : item.icon;
    },
    hasBadge(item) {
      return item.badge !== void 0 && item.badge !== null && item.badge !== false && item.badge !== "";
    },
    badgeValue(item) {
      return item.badge === true ? "" : item.badge;
    },
    showLabel(index) {
      if (this.labelVisibility === "never") {
        return false;
      }
      return this.labelVisibility !== "selected" || index === this.activeIndex;
    },
    itemCssClasses(item, index) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-item`,
        index === this.activeIndex ? `${baseCss}-item-active` : null,
        item.disabled ? "disabled" : "cursor-pointer",
        "flex",
        "flex-column",
        "align-items-center",
        "justify-content-center",
        "h-full",
        "relative"
      ];
    },
    indicatorCssClasses(index) {
      return [
        `${this.baseCss}-indicator`,
        index === this.activeIndex ? this.makeUiColorVariant(this.color, this.variant) : null,
        "flex",
        "align-items-center",
        "justify-content-center",
        "border-round-full",
        "transition-all",
        "transition-duration-200"
      ];
    },
    labelCssClasses(index) {
      return [
        `${this.baseCss}-label`,
        "text-xs",
        "truncate",
        "mt-1",
        index === this.activeIndex ? "font-semibold" : null
      ];
    },
    onItemClick(item, index, $event) {
      if (item.disabled) {
        $event.preventDefault();
        return;
      }
      this.$emit("select", { item, index, $event });
      if (item.value !== void 0 && item.value !== this.value) {
        this.$emit("update:value", item.value);
      }
      const modified = $event.metaKey || $event.ctrlKey || $event.shiftKey || $event.altKey || $event.button !== 0;
      if (item.to && !item.href && this.router && !modified && !item.target) {
        $event.preventDefault();
        this.router.push(item.to);
      }
    },
    // hide-on-scroll: scrolling down hides the bar, scrolling up (or focusing it) shows it again
    bindScroll() {
      this.unbindScroll();
      this.hidden = false;
      if (!this.hideOnScroll || typeof window === "undefined") {
        return;
      }
      const element = this.scrollTarget ? document.querySelector(this.scrollTarget) : window;
      if (!element) {
        return;
      }
      this.scrollElement = element;
      this.lastScroll = this.scrollPosition();
      element.addEventListener("scroll", this.onScroll, { passive: true });
    },
    unbindScroll() {
      if (this.scrollElement) {
        this.scrollElement.removeEventListener("scroll", this.onScroll);
        this.scrollElement = null;
      }
    },
    scrollPosition() {
      const element = this.scrollElement;
      if (!element) {
        return 0;
      }
      return element === window ? window.scrollY : element.scrollTop;
    },
    onScroll() {
      const position = this.scrollPosition();
      const delta = position - this.lastScroll;
      if (Math.abs(delta) < SCROLL_THRESHOLD) {
        return;
      }
      this.hidden = delta > 0 && position > 0;
      this.lastScroll = position;
    }
  }
};
const _hoisted_1$J = ["textContent"];
function _sfc_render$1u(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_badge = resolveComponent("bc-badge");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: "nav",
    "aria-label": $options.currentLabels.navigation,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle),
    onFocusin: _cache[0] || (_cache[0] = ($event) => $data.hidden = false)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_container, {
        display: "flex",
        class: normalizeClass([`${$data.baseCss}-items`, "w-full", "h-full", "justify-content-center"])
      }, {
        default: withCtx(() => [
          (openBlock(true), createElementBlock(Fragment, null, renderList($props.items, (item, index) => {
            return openBlock(), createBlock(resolveDynamicComponent($options.itemTag(item)), {
              key: item.value !== void 0 ? item.value : index,
              type: $options.itemTag(item) === "button" ? "button" : null,
              href: $options.itemTag(item) === "a" ? $options.itemHref(item) : null,
              target: $options.itemTag(item) === "a" && item.target ? item.target : null,
              disabled: $options.itemTag(item) === "button" && item.disabled ? true : null,
              "aria-disabled": $options.itemTag(item) === "a" && item.disabled ? "true" : null,
              tabindex: $options.itemTag(item) === "a" && item.disabled ? -1 : null,
              "aria-current": index === $options.activeIndex ? "page" : null,
              "aria-label": $options.showLabel(index) ? null : item.label,
              title: $options.showLabel(index) ? null : item.label,
              class: normalizeClass($options.itemCssClasses(item, index)),
              onClick: ($event) => $options.onItemClick(item, index, $event)
            }, {
              default: withCtx(() => [
                createElementVNode("span", {
                  class: normalizeClass($options.indicatorCssClasses(index))
                }, [
                  $options.hasBadge(item) ? (openBlock(), createBlock(_component_bc_badge, {
                    key: 0,
                    value: $options.badgeValue(item),
                    color: $props.badgeColor,
                    visible: true,
                    offset: 0,
                    class: normalizeClass([`${$data.baseCss}-badge`, item.badge === true ? `${$data.baseCss}-badge-dot` : null])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_icon, {
                        name: $options.itemIcon(item, index),
                        provider: $props.iconProvider,
                        class: normalizeClass([_ctx.makeFontSize($props.iconSize), "block"])
                      }, null, 8, ["name", "provider", "class"])
                    ]),
                    _: 2
                  }, 1032, ["value", "color", "class"])) : (openBlock(), createBlock(_component_bc_icon, {
                    key: 1,
                    name: $options.itemIcon(item, index),
                    provider: $props.iconProvider,
                    class: normalizeClass([_ctx.makeFontSize($props.iconSize), "block"])
                  }, null, 8, ["name", "provider", "class"]))
                ], 2),
                $options.showLabel(index) ? (openBlock(), createElementBlock("span", {
                  key: 0,
                  class: normalizeClass($options.labelCssClasses(index)),
                  textContent: toDisplayString(item.label)
                }, null, 10, _hoisted_1$J)) : createCommentVNode("", true)
              ]),
              _: 2
            }, 1032, ["type", "href", "target", "disabled", "aria-disabled", "tabindex", "aria-current", "aria-label", "title", "class", "onClick"]);
          }), 128))
        ]),
        _: 1
      }, 8, ["class"])
    ]),
    _: 1
  }, 8, ["aria-label", "class", "style"]);
}
const BcBottomNavigation = /* @__PURE__ */ _export_sfc(_sfc_main$1w, [["render", _sfc_render$1u]]);
BcBottomNavigation.install = (Vue) => {
  Vue.component(BcBottomNavigation.name, BcBottomNavigation);
};
const DEFAULT_LABELS$r = {
  dialog: "Bottom sheet",
  dismiss: "Close",
  handle: "Resize"
};
const FLING_VELOCITY$2 = 0.5;
const CLOSE_RATIO = 0.3;
const FOCUSABLE$2 = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
const _sfc_main$1v = {
  name: "BcBottomSheet",
  inheritAttrs: false,
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-bottom-sheet-${this.uuid()}`,
      baseCss: this.componentBaseCss("bottom-sheet"),
      isVisible: this.visible,
      rendered: this.visible,
      currentSnap: this.snap,
      // dragging: the height while resizing between snap points, and the offset while pulling down
      dragging: false,
      dragHeight: null,
      dragOffset: 0,
      dragStart: null,
      blockHandleClick: false,
      viewportHeight: typeof window === "undefined" ? 800 : window.innerHeight,
      returnFocus: null
    };
  },
  emits: [
    "update:visible",
    "update:snap"
  ],
  watch: {
    visible(value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false);
      }
    },
    snap(value) {
      this.currentSnap = this.clampSnap(value);
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$r,
        ...this.labels
      };
    },
    backdropCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-backdrop`,
        this.backdropBlur ? `${baseCss}-backdrop-blur` : null,
        "fixed",
        "top-0",
        "right-0",
        "bottom-0",
        "left-0"
      ];
    },
    sheetCssClasses() {
      return [
        this.baseCss,
        this.dragging ? `${this.baseCss}-dragging` : null,
        "fixed",
        "flex",
        "flex-column",
        "overflow-hidden",
        "outline-none"
      ];
    },
    snapHeights() {
      return this.snapPoints.map((point) => this.toPixels(point));
    },
    // the height of the current snap point (none without snap points: the content decides, up to max-height)
    snapHeight() {
      if (!this.snapHeights.length) {
        return null;
      }
      return this.snapHeights[this.clampSnap(this.currentSnap)];
    },
    sheetStyle() {
      const height = this.dragHeight !== null ? this.dragHeight : this.snapHeight;
      return {
        zIndex: this.zIndex,
        maxWidth: this.maxWidth,
        maxHeight: this.maxHeight,
        height: height !== null ? `${height}px` : null,
        "--bc-bottom-sheet-offset": `${this.dragOffset}px`
      };
    },
    headerCssClasses() {
      return [
        `${this.baseCss}-header`,
        "align-items-center",
        "gap-2",
        "px-4",
        this.handle ? "pb-2" : "py-3"
      ];
    },
    titleCssClasses() {
      return [
        `${this.baseCss}-title`,
        "truncate",
        this.makeFontSize(this.titleFontSize),
        this.makeFontWeight(this.titleFontWeight)
      ];
    },
    contentCssClasses() {
      return [
        `${this.baseCss}-content`,
        "flex-grow-1",
        "overflow-auto",
        this.contentPadding
      ];
    },
    swipeEnabled() {
      return this.swipeToClose || this.snapPoints.length > 1;
    }
  },
  props: {
    backdropBlur: {
      type: Boolean,
      default: false
    },
    contentPadding: {
      type: Array,
      default() {
        return [
          "px-4",
          "pb-4"
        ];
      }
    },
    dismissButton: {
      type: Boolean,
      default: false
    },
    dismissIcon: {
      type: String,
      default: "close"
    },
    elevation: {
      type: String,
      default: "3xl"
    },
    footerPadding: {
      type: Array,
      default() {
        return [
          "px-4",
          "py-3"
        ];
      }
    },
    handle: {
      type: Boolean,
      default: true
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    maxHeight: {
      type: String,
      default: "90vh"
    },
    maxWidth: {
      type: String,
      default: "640px"
    },
    modal: {
      type: Boolean,
      default: true
    },
    persistent: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "xl"
    },
    snap: {
      type: Number,
      default: 0
    },
    snapPoints: {
      type: Array,
      default() {
        return [];
      }
    },
    swipeToClose: {
      type: Boolean,
      default: true
    },
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: ".bc-app"
    },
    title: {
      type: String
    },
    titleFontSize: {
      type: String,
      default: "lg"
    },
    titleFontWeight: {
      type: String,
      default: "semibold"
    },
    visible: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 1e3
    }
  },
  mounted() {
    window.addEventListener("resize", this.onResize);
    if (this.isVisible) {
      this.onOpened();
    }
  },
  unmounted() {
    window.removeEventListener("resize", this.onResize);
  },
  methods: {
    // snap points: '50%' and '50vh' are shares of the viewport height, numbers and 'px' are pixels
    toPixels(point) {
      if (typeof point === "number") {
        return point;
      }
      const value = parseFloat(point);
      if (isNaN(value)) {
        return 0;
      }
      if (/(%|vh)$/.test(point)) {
        return this.viewportHeight * value / 100;
      }
      return value;
    },
    clampSnap(index) {
      const count = this.snapPoints.length;
      if (!count) {
        return 0;
      }
      return Math.min(count - 1, Math.max(0, parseInt(index, 10) || 0));
    },
    onResize() {
      this.viewportHeight = window.innerHeight;
    },
    setVisible(value, emit = true) {
      if (value === this.isVisible) {
        return;
      }
      this.isVisible = value;
      if (emit) {
        this.$emit("update:visible", value);
      }
      if (value) {
        this.onOpened();
      } else {
        this.onClosed();
      }
    },
    onOpened() {
      this.returnFocus = document.activeElement;
      this.rendered = true;
      this.currentSnap = this.clampSnap(this.snap);
      this.dragOffset = 0;
      this.dragHeight = null;
      this.$nextTick(() => {
        this.$nextTick(() => {
          if (this.modal) {
            this.focus();
          }
        });
      });
    },
    // the focus goes back where it was, if it was in the sheet (a non-modal sheet doesn't take the focus)
    onClosed() {
      this.dragging = false;
      const element = this.returnFocus;
      this.returnFocus = null;
      const sheet = this.getSheetElement();
      const focusInside = sheet && sheet.contains(document.activeElement);
      if ((this.modal || focusInside) && element && typeof element.focus === "function" && document.contains(element)) {
        element.focus({ preventScroll: true });
      }
    },
    onAfterLeave() {
      this.dragOffset = 0;
      this.dragHeight = null;
    },
    getSheetElement() {
      const sheet = this.$refs.sheet;
      return sheet ? sheet.$el : null;
    },
    focusableElements() {
      const sheet = this.getSheetElement();
      if (!sheet) {
        return [];
      }
      return [...sheet.querySelectorAll(FOCUSABLE$2)].filter((element) => element.offsetParent !== null || element === document.activeElement);
    },
    onBackdropPointerDown() {
      if (!this.persistent) {
        this.close();
      }
    },
    onKeyDown($event) {
      if ($event.key === "Escape" && !$event.defaultPrevented) {
        if (!this.persistent) {
          $event.preventDefault();
          this.close();
        }
        return;
      }
      if ($event.key === "Tab" && this.modal) {
        const elements = this.focusableElements();
        if (!elements.length) {
          $event.preventDefault();
          return;
        }
        const first = elements[0];
        const last = elements[elements.length - 1];
        const sheet = this.getSheetElement();
        if ($event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
          $event.preventDefault();
          last.focus();
        } else if (!$event.shiftKey && document.activeElement === last) {
          $event.preventDefault();
          first.focus();
        }
      }
    },
    // dragging: up and down between the snap points, down past the lowest one (or without snap points) to close
    onDragStart($event) {
      if (!this.swipeEnabled || $event.button !== 0 || $event.target.closest(`.${this.baseCss}-dismiss, input, textarea, select, [contenteditable="true"]`)) {
        return;
      }
      const sheet = this.getSheetElement();
      if (!sheet) {
        return;
      }
      this.dragStart = {
        element: $event.currentTarget,
        pointerId: $event.pointerId,
        y: $event.clientY,
        height: sheet.getBoundingClientRect().height,
        moved: false,
        samples: [{ y: $event.clientY, time: $event.timeStamp }]
      };
    },
    onDragMove($event) {
      const start = this.dragStart;
      if (!start) {
        return;
      }
      const delta = start.y - $event.clientY;
      if (!start.moved && Math.abs(delta) < 4) {
        return;
      }
      if (!start.moved) {
        start.element.setPointerCapture(start.pointerId);
      }
      start.moved = true;
      this.dragging = true;
      start.samples.push({ y: $event.clientY, time: $event.timeStamp });
      if (start.samples.length > 5) {
        start.samples.shift();
      }
      const heights = this.snapHeights;
      if (heights.length > 1) {
        const lowest = Math.min(...heights);
        const highest = Math.max(...heights);
        const height = start.height + delta;
        this.dragHeight = height > highest ? highest + (height - highest) / 4 : Math.max(lowest, height);
        this.dragOffset = height < lowest ? this.pullDown(lowest - height) : 0;
      } else {
        this.dragOffset = delta < 0 ? this.pullDown(-delta) : 0;
      }
    },
    // persistent sheets (and swipe-to-close off) resist being pulled down
    pullDown(distance) {
      return this.swipeToClose && !this.persistent ? distance : distance / 4;
    },
    onDragEnd($event) {
      const start = this.dragStart;
      this.dragStart = null;
      if (!start || !start.moved) {
        this.dragging = false;
        return;
      }
      const samples = start.samples;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const velocity = last.time > first.time ? (last.y - first.y) / (last.time - first.time) : 0;
      const sheetHeight = this.dragHeight !== null ? this.dragHeight : start.height;
      const closable = this.swipeToClose && !this.persistent;
      this.dragging = false;
      this.blockHandleClick = true;
      setTimeout(() => {
        this.blockHandleClick = false;
      });
      const heights = this.snapHeights;
      if (heights.length > 1) {
        const lowestIndex = heights.indexOf(Math.min(...heights));
        if (closable && (this.dragOffset > sheetHeight * CLOSE_RATIO || velocity > FLING_VELOCITY$2 && this.currentSnap === lowestIndex && this.dragOffset > 0)) {
          this.close();
          return;
        }
        this.snapTo(this.snapAfterDrag(sheetHeight, velocity));
        this.dragHeight = null;
        this.dragOffset = 0;
        return;
      }
      if (closable && (this.dragOffset > sheetHeight * CLOSE_RATIO || velocity > FLING_VELOCITY$2)) {
        this.close();
        return;
      }
      this.dragOffset = 0;
    },
    // the nearest snap point, or the next one in the direction of a fling
    snapAfterDrag(height, velocity) {
      const heights = this.snapHeights;
      const order = heights.map((value, index) => index).sort((first, second) => heights[first] - heights[second]);
      if (Math.abs(velocity) > FLING_VELOCITY$2) {
        const current = order.indexOf(this.clampSnap(this.currentSnap));
        const next = velocity > 0 ? current - 1 : current + 1;
        return order[Math.min(order.length - 1, Math.max(0, next))];
      }
      let nearest = 0;
      heights.forEach((value, index) => {
        if (Math.abs(value - height) < Math.abs(heights[nearest] - height)) {
          nearest = index;
        }
      });
      return nearest;
    },
    // the snap points from the lowest to the highest
    snapOrder() {
      const heights = this.snapHeights;
      return heights.map((value, index) => index).sort((first, second) => heights[first] - heights[second]);
    },
    onHandleClick() {
      if (this.dragging || this.blockHandleClick) {
        return;
      }
      const order = this.snapOrder();
      const position = order.indexOf(this.clampSnap(this.currentSnap));
      this.snapTo(order[(position + 1) % order.length]);
    },
    onHandleKeyDown($event) {
      const steps = {
        ArrowUp: 1,
        ArrowDown: -1
      };
      if (!steps[$event.key]) {
        return;
      }
      $event.preventDefault();
      const order = this.snapOrder();
      const position = order.indexOf(this.clampSnap(this.currentSnap));
      this.snapTo(order[Math.min(order.length - 1, Math.max(0, position + steps[$event.key]))]);
    },
    // public
    snapTo(index) {
      const snap = this.clampSnap(index);
      if (snap !== this.currentSnap) {
        this.currentSnap = snap;
        this.$emit("update:snap", snap);
      }
    },
    // public
    open() {
      this.setVisible(true);
    },
    // public
    close() {
      this.setVisible(false);
    },
    // public
    toggle() {
      this.setVisible(!this.isVisible);
    },
    // public: focuses the first focusable element, else the sheet itself
    focus() {
      const elements = this.focusableElements().filter((element) => !element.closest(`.${this.baseCss}-drag-area`));
      const target = elements[0] || this.getSheetElement();
      if (target) {
        target.focus({ preventScroll: true });
      }
    }
  }
};
const _hoisted_1$I = ["aria-label"];
function _sfc_render$1t(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_card = resolveComponent("bc-card");
  const _directive_scroll_lock = resolveDirective("scroll-lock");
  return $data.rendered ? (openBlock(), createBlock(Teleport, {
    key: 0,
    to: $props.teleportTo || "body",
    disabled: !$props.teleportTo,
    defer: ""
  }, [
    createVNode(Transition, {
      name: `${$data.baseCss}-backdrop`
    }, {
      default: withCtx(() => [
        $data.isVisible && $props.modal ? withDirectives((openBlock(), createBlock(_component_bc_container, {
          key: 0,
          class: normalizeClass($options.backdropCssClasses),
          style: normalizeStyle({ zIndex: $props.zIndex }),
          onPointerdown: withModifiers($options.onBackdropPointerDown, ["self"])
        }, null, 8, ["class", "style", "onPointerdown"])), [
          [_directive_scroll_lock]
        ]) : createCommentVNode("", true)
      ]),
      _: 1
    }, 8, ["name"]),
    createVNode(Transition, {
      name: $data.baseCss,
      onAfterLeave: $options.onAfterLeave
    }, {
      default: withCtx(() => [
        $data.isVisible ? (openBlock(), createBlock(_component_bc_card, mergeProps({
          key: 0,
          ref: "sheet"
        }, _ctx.$attrs, {
          id: $data.id,
          role: "dialog",
          tabindex: "-1",
          "aria-modal": $props.modal ? "true" : null,
          "aria-labelledby": $props.title ? `${$data.id}-title` : null,
          "aria-label": $props.title ? null : $options.currentLabels.dialog,
          elevation: $props.elevation,
          roundness: $props.roundness,
          "border-width": 0,
          class: $options.sheetCssClasses,
          style: $options.sheetStyle,
          onKeydown: $options.onKeyDown
        }), {
          default: withCtx(() => [
            createVNode(_component_bc_container, {
              class: normalizeClass([`${$data.baseCss}-drag-area`, $options.swipeEnabled ? `${$data.baseCss}-draggable` : null]),
              onPointerdown: $options.onDragStart,
              onPointermove: $options.onDragMove,
              onPointerup: $options.onDragEnd,
              onPointercancel: $options.onDragEnd
            }, {
              default: withCtx(() => [
                $props.handle ? (openBlock(), createBlock(_component_bc_container, {
                  key: 0,
                  display: "flex",
                  class: normalizeClass(["justify-content-center", "pt-2", "pb-1"])
                }, {
                  default: withCtx(() => [
                    $props.snapPoints.length > 1 ? (openBlock(), createElementBlock("button", {
                      key: 0,
                      type: "button",
                      class: normalizeClass([`${$data.baseCss}-handle`, `${$data.baseCss}-handle-button`]),
                      "aria-label": $options.currentLabels.handle,
                      onClick: _cache[0] || (_cache[0] = (...args) => $options.onHandleClick && $options.onHandleClick(...args)),
                      onKeydown: _cache[1] || (_cache[1] = (...args) => $options.onHandleKeyDown && $options.onHandleKeyDown(...args))
                    }, null, 42, _hoisted_1$I)) : (openBlock(), createElementBlock("span", {
                      key: 1,
                      class: normalizeClass([`${$data.baseCss}-handle`]),
                      "aria-hidden": "true"
                    }, null, 2))
                  ]),
                  _: 1
                })) : createCommentVNode("", true),
                _ctx.$slots.header || $props.title || $props.dismissButton ? (openBlock(), createBlock(_component_bc_container, {
                  key: 1,
                  display: "flex",
                  class: normalizeClass($options.headerCssClasses)
                }, {
                  default: withCtx(() => [
                    createVNode(_component_bc_container, {
                      class: normalizeClass(["flex-grow-1", "min-w-0"])
                    }, {
                      default: withCtx(() => [
                        renderSlot(_ctx.$slots, "header", {}, () => [
                          $props.title ? (openBlock(), createBlock(_component_bc_container, {
                            key: 0,
                            id: `${$data.id}-title`,
                            class: normalizeClass($options.titleCssClasses),
                            textContent: toDisplayString($props.title)
                          }, null, 8, ["id", "class", "textContent"])) : createCommentVNode("", true)
                        ])
                      ]),
                      _: 3
                    }),
                    $props.dismissButton ? (openBlock(), createBlock(_component_bc_btn, {
                      key: 0,
                      icon: $props.dismissIcon,
                      "icon-provider": $props.iconProvider,
                      variant: "ghost",
                      size: "sm",
                      title: $options.currentLabels.dismiss,
                      "aria-label": $options.currentLabels.dismiss,
                      class: normalizeClass([`${$data.baseCss}-dismiss`]),
                      onClick: $options.close
                    }, null, 8, ["icon", "icon-provider", "title", "aria-label", "class", "onClick"])) : createCommentVNode("", true)
                  ]),
                  _: 3
                }, 8, ["class"])) : createCommentVNode("", true)
              ]),
              _: 3
            }, 8, ["class", "onPointerdown", "onPointermove", "onPointerup", "onPointercancel"]),
            createVNode(_component_bc_container, {
              ref: "content",
              class: normalizeClass($options.contentCssClasses)
            }, {
              default: withCtx(() => [
                renderSlot(_ctx.$slots, "default")
              ]),
              _: 3
            }, 8, ["class"]),
            _ctx.$slots.footer ? (openBlock(), createBlock(_component_bc_container, {
              key: 0,
              class: normalizeClass([`${$data.baseCss}-footer`, $props.footerPadding])
            }, {
              default: withCtx(() => [
                renderSlot(_ctx.$slots, "footer")
              ]),
              _: 3
            }, 8, ["class"])) : createCommentVNode("", true)
          ]),
          _: 3
        }, 16, ["id", "aria-modal", "aria-labelledby", "aria-label", "elevation", "roundness", "class", "style", "onKeydown"])) : createCommentVNode("", true)
      ]),
      _: 3
    }, 8, ["name", "onAfterLeave"])
  ], 8, ["to", "disabled"])) : createCommentVNode("", true);
}
const BcBottomSheet = /* @__PURE__ */ _export_sfc(_sfc_main$1v, [["render", _sfc_render$1t]]);
BcBottomSheet.install = (Vue) => {
  Vue.component(BcBottomSheet.name, BcBottomSheet);
};
const _sfc_main$1u = {
  name: "BcBrandColor",
  mixins: [
    methods
  ],
  data() {
    return {
      hsl: null,
      baseCss: this.componentBaseCss("brand-color")
    };
  },
  props: {
    hex: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    swatches: {
      type: Object,
      default: () => {
        return {
          50: 95,
          100: 90,
          200: 80,
          300: 70,
          400: 65,
          600: 40,
          700: 30,
          800: 20,
          900: 10,
          950: 7.5,
          1e3: 5
        };
      }
    }
  },
  computed: {
    getLightness() {
      return this.hsl.split(",").slice(0, 2).join(",");
    },
    sanitizeClass() {
      return this.name.toLowerCase().replace(/\s+/g, " ").replace(/\s+/g, "-");
    }
  },
  watch: {
    hex() {
      this.onMounted();
    }
  },
  mounted() {
    this.onMounted();
  },
  methods: {
    onMounted() {
      this.hsl = this.hexToHsl(this.hex);
    },
    hexToHsl(hex) {
      hex = hex.replace(/#/g, "");
      if (hex.length === 3) {
        hex = hex.split("").map(function(hex2) {
          return hex2 + hex2;
        }).join("");
      }
      const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})[\da-z]{0,0}$/i.exec(hex);
      if (!result) {
        return null;
      }
      let r = parseInt(result[1], 16);
      let g = parseInt(result[2], 16);
      let b = parseInt(result[3], 16);
      r /= 255, g /= 255, b /= 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h2;
      let s;
      let l = (max + min) / 2;
      if (max === min) {
        h2 = s = 0;
      } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r:
            h2 = (g - b) / d + (g < b ? 6 : 0);
            break;
          case g:
            h2 = (b - r) / d + 2;
            break;
          case b:
            h2 = (r - g) / d + 4;
            break;
        }
        h2 /= 6;
      }
      s = s * 100;
      s = Math.round(s);
      l = l * 100;
      l = Math.round(l);
      h2 = Math.round(360 * h2);
      return `${h2}, ${s}%, ${l}%`;
    }
  }
};
function _sfc_render$1s(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  return $data.hsl ? (openBlock(), createBlock(_component_bc_reactive_style, { key: 0 }, {
    default: withCtx(() => [
      (openBlock(true), createElementBlock(Fragment, null, renderList($props.swatches, (lightness, swatch) => {
        return openBlock(), createElementBlock(Fragment, null, [
          createTextVNode(" .bc-app .bg-" + toDisplayString($options.sanitizeClass) + "-" + toDisplayString(swatch) + " { background-color: hsl(" + toDisplayString($options.getLightness) + ", " + toDisplayString(lightness) + "%); } .bc-app .text-" + toDisplayString($options.sanitizeClass) + "-" + toDisplayString(swatch) + " { color: hsl(" + toDisplayString($options.getLightness) + ", " + toDisplayString(lightness) + "%); } .bc-app .border-" + toDisplayString($options.sanitizeClass) + "-" + toDisplayString(swatch) + " { border-color: hsl(" + toDisplayString($options.getLightness) + ", " + toDisplayString(lightness) + "%); } ", 1)
        ], 64);
      }), 256)),
      createTextVNode(" .bc-app .text-" + toDisplayString($options.sanitizeClass) + ", .bc-app .text-" + toDisplayString($options.sanitizeClass) + "-500 { color: " + toDisplayString($props.hex) + "; } .bc-app .bg-" + toDisplayString($options.sanitizeClass) + ", .bc-app .bg-" + toDisplayString($options.sanitizeClass) + "-500 { background-color: " + toDisplayString($props.hex) + "; } .bc-app .border-" + toDisplayString($options.sanitizeClass) + ", .bc-app .border-" + toDisplayString($options.sanitizeClass) + "-500 { border-color: " + toDisplayString($props.hex) + "; } ", 1)
    ]),
    _: 1
  })) : createCommentVNode("", true);
}
const BcBrandColor = /* @__PURE__ */ _export_sfc(_sfc_main$1u, [["render", _sfc_render$1s]]);
BcBrandColor.install = (Vue) => {
  Vue.component(BcBrandColor.name, BcBrandColor);
};
const DEFAULT_LABELS$q = {
  breadcrumbs: "Breadcrumbs"
};
const _sfc_main$1t = {
  name: "BcBreadcrumbs",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("breadcrumbs")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$q,
        ...this.labels
      };
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.lastItemDisabled ? `${baseCss}-last-item-disabled` : null,
        `text-${this.fontSize}`,
        `text-${this.xAlign}`,
        "bc-container",
        "select-none"
      ];
    },
    listCssClasses() {
      return [
        `${this.baseCss}-list`,
        "inline-block",
        "truncate"
      ];
    }
  },
  props: {
    xAlign: {
      type: String,
      default: "left"
    },
    useRouter: {
      type: Boolean,
      default: true
    },
    underline: {
      type: Boolean,
      default: true
    },
    fontSize: {
      type: String,
      default: "sm"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    lastItemDisabled: {
      type: Boolean,
      default: true
    },
    target: {
      type: String,
      default: "_self"
    },
    divider: {
      type: String,
      default: "&raquo;"
    }
  }
};
const _hoisted_1$H = ["aria-label"];
function _sfc_render$1r(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("div", {
    role: "navigation",
    "aria-label": $options.currentLabels.breadcrumbs,
    class: normalizeClass($options.componentCssClasses)
  }, [
    createElementVNode("ul", {
      class: normalizeClass($options.listCssClasses)
    }, [
      renderSlot(_ctx.$slots, "default")
    ], 2)
  ], 10, _hoisted_1$H);
}
const BcBreadcrumbs = /* @__PURE__ */ _export_sfc(_sfc_main$1t, [["render", _sfc_render$1r]]);
BcBreadcrumbs.install = (Vue) => {
  Vue.component(BcBreadcrumbs.name, BcBreadcrumbs);
};
const _sfc_main$1s = {
  name: "BcBreadcrumbsItem",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("breadcrumbs-item")
    };
  },
  computed: {
    parent() {
      return this.$parent.$props;
    },
    // use-router defaults to true; without vue-router installed the items are plain links
    usesRouter() {
      return this.parent.useRouter && !!this.$.appContext.config.globalProperties.$router;
    },
    dividerCssClasses() {
      return [
        `${this.baseCss}-divider`,
        "inline-block",
        "ml-2",
        "opacity-50"
      ];
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.parent.underline ? "underline" : null,
        "inline-block",
        "m-1",
        "white-space-nowrap"
      ];
    }
  },
  props: {
    to: {
      type: String,
      required: true
    }
  }
};
const _hoisted_1$G = ["innerHTML"];
function _sfc_render$1q(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("li", {
    class: normalizeClass($options.componentCssClasses)
  }, [
    (openBlock(), createBlock(resolveDynamicComponent($options.usesRouter ? "router-link" : "a"), {
      to: $props.to,
      href: $props.to,
      target: $options.parent.target,
      class: normalizeClass(["inline-block"])
    }, {
      default: withCtx(() => [
        renderSlot(_ctx.$slots, "default")
      ]),
      _: 3
    }, 8, ["to", "href", "target"])),
    $options.parent.divider ? (openBlock(), createElementBlock("span", {
      key: 0,
      "aria-hidden": "true",
      innerHTML: $options.parent.divider,
      class: normalizeClass($options.dividerCssClasses)
    }, null, 10, _hoisted_1$G)) : createCommentVNode("", true)
  ], 2);
}
const BcBreadcrumbsItem = /* @__PURE__ */ _export_sfc(_sfc_main$1s, [["render", _sfc_render$1q]]);
BcBreadcrumbsItem.install = (Vue) => {
  Vue.component(BcBreadcrumbsItem.name, BcBreadcrumbsItem);
};
const _sfc_main$1r = {
  name: "BcBtn",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("btn")
    };
  },
  computed: {
    style() {
      return {
        width: this.width
      };
    },
    labelCssClasses() {
      return [
        `${this.baseCss}-label`,
        "truncate",
        `font-${this.fontWeight}`
      ];
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      const inert = this.inert;
      return [
        baseCss,
        this.loading ? `${baseCss}-loading` : null,
        this.icon ? `${baseCss}-icon-only` : null,
        this.iconLeft ? `${baseCss}-with-icon-left` : null,
        this.iconRight ? `${baseCss}-with-icon-right` : null,
        this.block ? ["block", "w-full"] : ["inline-block", "align-middle"],
        this.uppercase ? "uppercase" : null,
        this.disabled && !this.inert ? ["disabled"] : null,
        this.loading ? ["cursor-default", "pointer-events-none"] : null,
        inert ? ["cursor-default", "pointer-events-none"] : "cursor-pointer",
        `${baseCss}-${this.size}`,
        `shadow-${this.elevation}`,
        `bg-${this.color}-${this.variant}`,
        `border-round-${this.roundness}`,
        "select-none",
        "text-center",
        "align-middle",
        "outline-none",
        "relative",
        "overflow-hidden",
        "transition-ease-out",
        "transition-all"
      ];
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "sm"
    },
    fontWeight: {
      type: String,
      default: "medium"
    },
    href: {
      type: String
    },
    icon: {
      type: String
    },
    iconLeft: {
      type: String
    },
    iconLoading: {
      type: String,
      default: "loading"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconRight: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "full"
    },
    tag: {
      type: String,
      default: "button"
    },
    to: {
      type: String
    },
    type: {
      type: String,
      default: "button",
      validator: (value) => {
        return ["button", "submit", "reset"].includes(value);
      }
    },
    size: {
      type: String,
      default: "sm"
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: "solid"
    },
    width: {
      type: String
    }
  }
};
function _sfc_render$1p(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createBlock(resolveDynamicComponent($props.tag), {
    to: $props.to,
    href: $props.href,
    style: normalizeStyle($options.style),
    disabled: $props.tag === "button" ? $props.disabled : null,
    type: $props.tag === "button" ? $props.type : null,
    "aria-busy": $props.loading ? "true" : null,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, {
        role: "none",
        class: normalizeClass([`text-${$props.size}`, "inline-table", "w-auto"]),
        "y-align": "middle"
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              $props.iconLeft ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                "x-align": "right",
                class: normalizeClass([`${$data.baseCss}-icon`, `${$data.baseCss}-icon-left`])
              }, {
                default: withCtx(() => [
                  $props.iconLeft ? (openBlock(), createBlock(_component_bc_icon, {
                    key: 0,
                    name: $props.iconLeft,
                    provider: $props.iconProvider
                  }, null, 8, ["name", "provider"])) : createCommentVNode("", true)
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                "x-align": "center",
                class: normalizeClass([`${$data.baseCss}-label-cell`])
              }, {
                default: withCtx(() => [
                  $props.icon && (!$props.iconLeft && !$props.iconRight) && !$props.loading ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                    createElementVNode("div", {
                      class: normalizeClass($options.labelCssClasses)
                    }, toDisplayString($data.baseCss), 3),
                    createVNode(_component_bc_icon, {
                      provider: $props.iconProvider,
                      name: $props.icon,
                      class: normalizeClass([`${$data.baseCss}-icon-only`])
                    }, null, 8, ["provider", "name", "class"])
                  ], 64)) : (openBlock(), createElementBlock("div", {
                    key: 1,
                    class: normalizeClass($options.labelCssClasses)
                  }, [
                    renderSlot(_ctx.$slots, "default")
                  ], 2)),
                  $props.loading ? (openBlock(), createBlock(_component_bc_icon, {
                    key: 2,
                    provider: $props.iconProvider,
                    name: $props.iconLoading,
                    class: normalizeClass(["animate-spin"])
                  }, null, 8, ["provider", "name"])) : createCommentVNode("", true)
                ]),
                _: 3
              }, 8, ["class"]),
              $props.iconRight ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                "x-align": "left",
                class: normalizeClass([`${$data.baseCss}-icon`, `${$data.baseCss}-icon-right`])
              }, {
                default: withCtx(() => [
                  $props.iconRight ? (openBlock(), createBlock(_component_bc_icon, {
                    key: 0,
                    name: $props.iconRight,
                    provider: $props.iconProvider
                  }, null, 8, ["name", "provider"])) : createCommentVNode("", true)
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 3
          })
        ]),
        _: 3
      }, 8, ["class"])
    ]),
    _: 3
  }, 8, ["to", "href", "style", "disabled", "type", "aria-busy", "class"]);
}
const BcBtn = /* @__PURE__ */ _export_sfc(_sfc_main$1r, [["render", _sfc_render$1p]]);
BcBtn.install = (Vue) => {
  Vue.component(BcBtn.name, BcBtn);
};
const _sfc_main$1q = {
  name: "BcBtnGroup",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("btn-group")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        this.block ? null : "align-middle",
        this.disabled && !this.inert ? "disabled" : null,
        "overflow-hidden",
        "select-none"
      ];
    },
    componentStyle() {
      return {
        width: this.width
      };
    }
  },
  emits: [
    "update:selection"
  ],
  props: {
    block: {
      type: Boolean,
      default: true
    },
    buttons: {
      type: Array,
      default() {
        return [];
      }
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "sm"
    },
    exclusive: {
      type: Boolean,
      default: false
    },
    fontWeight: {
      type: String,
      default: "medium"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "full"
    },
    selection: {
      type: Array,
      default() {
        return [];
      }
    },
    size: {
      type: String,
      default: "sm"
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: "solid"
    },
    width: {
      type: String
    }
  },
  methods: {
    onBtnClick(name) {
      const exclusive = this.exclusive;
      const selection = this.selection;
      const event = "update:selection";
      if (exclusive) {
        this.$emit(event, [name]);
      } else {
        if (selection.includes(name)) {
          const index = selection.findIndex((item) => item === name);
          selection.splice(index, 1);
          this.$emit(event, selection);
        } else {
          this.$emit(event, selection.concat([name]));
        }
      }
    }
  }
};
function _sfc_render$1o(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    role: "group",
    display: $props.block ? "block" : "inline-block",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle),
    inert: $props.inert
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_container, null, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout, {
            role: "none",
            "equal-cells": "",
            "x-align": "center",
            "y-align": "middle"
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_row, { role: "none" }, {
                default: withCtx(() => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($props.buttons, (button) => {
                    return openBlock(), createBlock(_component_bc_table_layout_cell, {
                      role: "none",
                      class: normalizeClass([$props.selection.includes(button.name) ? [`${$data.baseCss}-btn-selected`, "relative"] : null])
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_bc_btn, {
                          onClick: ($event) => $options.onBtnClick(button.name),
                          block: "",
                          elevation: "none",
                          roundness: "null",
                          "icon-provider": $props.iconProvider,
                          title: button.hint,
                          "aria-pressed": $props.selection.includes(button.name) ? "true" : "false",
                          "aria-label": button.label ? null : button.hint || button.name,
                          disabled: button.disabled,
                          inert: button.inert,
                          "font-weight": $props.fontWeight,
                          uppercase: $props.uppercase,
                          size: $props.size,
                          "icon-left": button.icon,
                          icon: button.label ? null : button.icon,
                          color: $props.color,
                          variant: $props.variant
                        }, {
                          default: withCtx(() => [
                            createTextVNode(toDisplayString(button.label), 1)
                          ]),
                          _: 2
                        }, 1032, ["onClick", "icon-provider", "title", "aria-pressed", "aria-label", "disabled", "inert", "font-weight", "uppercase", "size", "icon-left", "icon", "color", "variant"])
                      ]),
                      _: 2
                    }, 1032, ["class"]);
                  }), 256))
                ]),
                _: 1
              })
            ]),
            _: 1
          })
        ]),
        _: 1
      })
    ]),
    _: 1
  }, 8, ["display", "class", "style", "inert"]);
}
const BcBtnGroup = /* @__PURE__ */ _export_sfc(_sfc_main$1q, [["render", _sfc_render$1o]]);
BcBtnGroup.install = (Vue) => {
  Vue.component(BcBtnGroup.name, BcBtnGroup);
};
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_MONTH = /^\d{4}-\d{2}$/;
const pad$1 = (value) => String(value).padStart(2, "0");
const toDate = (iso) => {
  const [year, month, day] = iso.split("-").map((part) => parseInt(part, 10));
  return new Date(year, month - 1, day || 1);
};
const toIso = (date) => `${date.getFullYear()}-${pad$1(date.getMonth() + 1)}-${pad$1(date.getDate())}`;
const daysInMonth = (year, month) => new Date(year, month, 0).getDate();
const addDays = (iso, days) => {
  const date = toDate(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
};
const addMonths = (iso, months) => {
  const date = toDate(iso);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  date.setDate(Math.min(day, daysInMonth(date.getFullYear(), date.getMonth() + 1)));
  return toIso(date);
};
const isoWeek = (date) => {
  const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 3 - (date.getDay() + 6) % 7);
  const firstThursday = new Date(thursday.getFullYear(), 0, 4);
  return 1 + Math.round(((thursday - firstThursday) / 864e5 - 3 + (firstThursday.getDay() + 6) % 7) / 7);
};
const TOKENS$1 = /yyyy|yy|MM|M|dd|d/g;
const localeFormat = (locale) => {
  const parts = new Intl.DateTimeFormat(locale || void 0, { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(2026, 10, 22));
  const tokens = {
    year: "yyyy",
    month: "MM",
    day: "dd"
  };
  return parts.map((part) => tokens[part.type] || part.value.replace(/[‎‏]/g, "")).join("");
};
const formatDate = (iso, format) => {
  const [year, month, day] = iso.split("-");
  const values = {
    yyyy: year,
    yy: year.slice(2),
    MM: month,
    M: String(parseInt(month, 10)),
    dd: day,
    d: String(parseInt(day, 10))
  };
  return format.replace(TOKENS$1, (token) => values[token]);
};
const escapeRegExp$1 = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const parseDate = (text, format) => {
  const order = [];
  let pattern = "";
  let last = 0;
  const separator = (literal) => literal.trim() ? `\\s*${escapeRegExp$1(literal.trim())}\\s*` : literal ? "\\s+" : "";
  format.replace(TOKENS$1, (token, offset) => {
    pattern += separator(format.slice(last, offset));
    pattern += token === "yyyy" ? "(\\d{4}|\\d{2})" : token === "yy" ? "(\\d{2})" : "(\\d{1,2})";
    order.push(token.charAt(0));
    last = offset + token.length;
    return token;
  });
  pattern += format.slice(last).trim() ? `(?:${separator(format.slice(last))})?` : "";
  const match = new RegExp(`^\\s*${pattern}\\s*$`).exec(text);
  if (!match) {
    return null;
  }
  const values = {};
  order.forEach((token, index) => {
    values[token] = parseInt(match[index + 1], 10);
  });
  const year = values.y < 100 ? 2e3 + values.y : values.y;
  const month = values.M;
  const day = values.d;
  if (!year || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return null;
  }
  return `${year}-${pad$1(month)}-${pad$1(day)}`;
};
const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const isRangeAllowed = (start, end, { minRange, maxRange, allowDisabled, isDisabled }) => {
  const length = daysBetween(start, end) + 1;
  if (minRange && length < minRange || maxRange && length > maxRange) {
    return false;
  }
  if (allowDisabled || !isDisabled) {
    return true;
  }
  let date = addDays(start, 1);
  while (date < end) {
    if (isDisabled(date)) {
      return false;
    }
    date = addDays(date, 1);
  }
  return true;
};
const SUNDAY = new Date(2026, 0, 4);
const ROWS = 6;
const PICKER_ITEMS = 12;
const PICKER_COLUMNS = 3;
const DEFAULT_LABELS$p = {
  prev: "Previous month",
  next: "Next month",
  prevYear: "Previous year",
  nextYear: "Next year",
  prevYears: "Previous years",
  nextYears: "Next years",
  week: "#"
};
const _sfc_main$1p = {
  name: "BcCalendar",
  mixins: [
    methods
  ],
  data() {
    const today = toIso(/* @__PURE__ */ new Date());
    return {
      id: `bc-calendar-${this.uuid()}`,
      baseCss: this.componentBaseCss("calendar"),
      today,
      // the first month shown
      viewMonth: today.slice(0, 7),
      focusedDate: today,
      // first day of a range while picking its end
      rangeStart: null,
      hoverDate: null,
      // 'days', or the month/year picker's 'months' and 'years'
      view: "days",
      // the year of the months view, the first year of the years view
      pickerYear: parseInt(today.slice(0, 4), 10),
      pickerYearStart: 0,
      // roving focus in the picker: 'YYYY-MM' in the months view, 'YYYY' in the years view
      focusedPickerValue: null
    };
  },
  emits: [
    "update:month",
    "update:value"
  ],
  watch: {
    month(value) {
      if (value && ISO_MONTH.test(value) && value !== this.viewMonth) {
        this.setViewMonth(value, false);
      }
    },
    value() {
      this.rangeStart = null;
      const first = this.selectedDates[0];
      if (first && !this.selectedDates.some((date) => this.isMonthVisible(date.slice(0, 7)))) {
        this.setViewMonth(this.startMonthFor(first.slice(0, 7)));
        this.focusedDate = first;
      }
    },
    monthCount() {
      if (!this.isMonthVisible(this.focusedDate.slice(0, 7))) {
        this.focusedDate = this.clampToMonth(this.focusedDate, this.viewMonth);
      }
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeFontSize(this.size),
        this.disabled && !this.inert ? "disabled" : null,
        this.block ? "block" : ["inline-block", "align-top"],
        "select-none"
      ];
    },
    monthsCssClasses() {
      return [
        `${this.baseCss}-months`,
        "flex",
        "flex-row",
        "flex-wrap",
        "justify-content-center"
      ];
    },
    monthCssClasses() {
      return [
        `${this.baseCss}-month`,
        this.block ? "flex-auto" : null
      ];
    },
    headerCssClasses() {
      return [
        `${this.baseCss}-header`,
        "flex",
        "flex-row",
        "align-items-center",
        "justify-content-between",
        "mb-1"
      ];
    },
    titleCssClasses() {
      return [
        `${this.baseCss}-title`,
        this.makeFontWeight(this.fontWeight),
        "flex-auto",
        "text-center",
        "truncate",
        "px-1"
      ];
    },
    tableCssClasses() {
      return [
        `${this.baseCss}-table`,
        this.block ? "w-full" : null
      ];
    },
    // the value as a list of valid iso dates: one for a single date, up to two for a range
    selectedDates() {
      const value = Array.isArray(this.value) ? this.value : [this.value];
      return value.filter((date) => typeof date === "string" && ISO_DATE.test(date));
    },
    titleButtonCssClasses() {
      return [
        `${this.baseCss}-title-btn`,
        this.makeBorderRadius(this.roundness),
        "cursor-pointer"
      ];
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$p,
        ...this.labels
      };
    },
    // [start, end] of the range to show: the one being picked (up to the hovered day, if it can end the range) or
    // the value
    rangeBounds() {
      if (!this.range) {
        return null;
      }
      const hover = this.hoverDate;
      const end = hover && !this.isDateDisabled(hover) && !this.isOutsidePendingRange(hover) ? hover : this.rangeStart;
      const dates = this.rangeStart ? [this.rangeStart, end] : this.selectedDates.slice(0, 2);
      if (dates.length < 2) {
        return dates.length ? [dates[0], dates[0]] : null;
      }
      return [...dates].sort();
    },
    formatters() {
      const locale = this.locale || void 0;
      return {
        month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
        monthShort: new Intl.DateTimeFormat(locale, { month: "short" }),
        year: new Intl.DateTimeFormat(locale, { year: "numeric" }),
        weekdayShort: new Intl.DateTimeFormat(locale, { weekday: this.weekdayFormat }),
        weekdayLong: new Intl.DateTimeFormat(locale, { weekday: "long" }),
        day: new Intl.DateTimeFormat(locale, { dateStyle: "full" })
      };
    },
    monthCount() {
      return Math.max(1, parseInt(this.months, 10) || 1);
    },
    lastViewMonth() {
      return addMonths(`${this.viewMonth}-01`, this.monthCount - 1).slice(0, 7);
    },
    grids() {
      return Array.from({ length: this.monthCount }, (value, index) => {
        const month = addMonths(`${this.viewMonth}-01`, index).slice(0, 7);
        return {
          month,
          title: this.formatters.month.format(toDate(month)),
          weeks: this.makeWeeks(month, index)
        };
      });
    },
    weekdays() {
      return Array.from({ length: 7 }, (value, index) => {
        const weekday = (this.firstDayOfWeek + index) % 7;
        const date = new Date(SUNDAY.getFullYear(), SUNDAY.getMonth(), SUNDAY.getDate() + weekday);
        return {
          index: weekday,
          short: this.formatters.weekdayShort.format(date),
          long: this.formatters.weekdayLong.format(date)
        };
      });
    },
    // while picking a range: the nearest disabled dates before and after its start, which the range can't cross
    // (only searched within the shown days: the others can't be clicked)
    rangeBlockers() {
      if (!this.range || !this.rangeStart || this.allowDisabledInRange) {
        return null;
      }
      const first = this.gridStartFor(this.viewMonth);
      const last = addDays(this.gridStartFor(this.lastViewMonth), ROWS * 7 - 1);
      const find = (step, inside) => {
        let date = addDays(this.rangeStart, step);
        while (inside(date)) {
          if (this.isDateDisabled(date)) {
            return date;
          }
          date = addDays(date, step);
        }
        return null;
      };
      return {
        before: find(-1, (date) => date >= first),
        after: find(1, (date) => date <= last)
      };
    },
    pickerTitle() {
      if (this.view === "months") {
        return this.formatYear(this.pickerYear);
      }
      return `${this.formatYear(this.pickerYearStart)} – ${this.formatYear(this.pickerYearStart + PICKER_ITEMS - 1)}`;
    },
    pickerItems() {
      const minMonth = this.min ? this.min.slice(0, 7) : null;
      const maxMonth = this.max ? this.max.slice(0, 7) : null;
      if (this.view === "months") {
        return Array.from({ length: PICKER_ITEMS }, (item, index) => {
          const value = `${this.pickerYear}-${pad$1(index + 1)}`;
          const date = toDate(value);
          return {
            value,
            label: this.formatters.monthShort.format(date),
            ariaLabel: this.formatters.month.format(date),
            disabled: this.disabled || !!minMonth && value < minMonth || !!maxMonth && value > maxMonth,
            current: value === this.today.slice(0, 7),
            selected: this.selectedDates.some((selected) => selected.slice(0, 7) === value)
          };
        });
      }
      return Array.from({ length: PICKER_ITEMS }, (item, index) => {
        const year = this.pickerYearStart + index;
        const value = String(year);
        return {
          value,
          label: this.formatYear(year),
          ariaLabel: this.formatYear(year),
          disabled: this.disabled || !!minMonth && value < minMonth.slice(0, 4) || !!maxMonth && value > maxMonth.slice(0, 4),
          current: value === this.today.slice(0, 4),
          selected: this.selectedDates.some((selected) => selected.slice(0, 4) === value)
        };
      });
    },
    pickerRows() {
      return Array.from({ length: PICKER_ITEMS / PICKER_COLUMNS }, (row, index) => {
        return this.pickerItems.slice(index * PICKER_COLUMNS, (index + 1) * PICKER_COLUMNS);
      });
    },
    pickerPrevDisabled() {
      const first = this.view === "months" ? this.pickerYear : this.pickerYearStart;
      return !!this.min && parseInt(this.min.slice(0, 4), 10) > first - 1;
    },
    pickerNextDisabled() {
      const last = this.view === "months" ? this.pickerYear : this.pickerYearStart + PICKER_ITEMS - 1;
      return !!this.max && parseInt(this.max.slice(0, 4), 10) < last + 1;
    },
    prevDisabled() {
      return !!this.min && this.min.slice(0, 7) > addMonths(`${this.viewMonth}-01`, -1).slice(0, 7);
    },
    nextDisabled() {
      return !!this.max && this.max.slice(0, 7) < addMonths(`${this.lastViewMonth}-01`, 1).slice(0, 7);
    }
  },
  props: {
    allowDisabledInRange: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    disabledDates: {
      type: [Array, Function]
    },
    firstDayOfWeek: {
      type: Number,
      default: 1,
      validator: (value) => value >= 0 && value <= 6
    },
    fontWeight: {
      type: String,
      default: "medium"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    icons: {
      type: Object,
      default() {
        return {
          prev: "chevron-left",
          next: "chevron-right"
        };
      }
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default() {
        return {
          prev: "Previous month",
          next: "Next month",
          prevYear: "Previous year",
          nextYear: "Next year",
          prevYears: "Previous years",
          nextYears: "Next years",
          week: "#"
        };
      }
    },
    locale: {
      type: String
    },
    max: {
      type: String
    },
    maxRange: {
      type: Number
    },
    min: {
      type: String
    },
    minRange: {
      type: Number
    },
    month: {
      type: String
    },
    months: {
      type: Number,
      default: 1
    },
    monthsBefore: {
      type: Number,
      default: 0
    },
    monthYearPicker: {
      type: Boolean,
      default: true
    },
    range: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "full"
    },
    showOutsideDays: {
      type: Boolean,
      default: true
    },
    showWeekNumbers: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: "sm"
    },
    value: {
      type: [String, Array]
    },
    variant: {
      type: String,
      default: "solid"
    },
    weekdayFormat: {
      type: String,
      default: "short",
      validator: (value) => {
        return [
          "narrow",
          "short",
          "long"
        ].includes(value);
      }
    }
  },
  created() {
    const first = this.selectedDates[0];
    if (this.month && ISO_MONTH.test(this.month)) {
      this.viewMonth = this.month;
    } else {
      this.viewMonth = this.startMonthFor((first || this.today).slice(0, 7));
    }
    if (first && this.isMonthVisible(first.slice(0, 7))) {
      this.focusedDate = first;
    } else {
      this.focusedDate = this.isMonthVisible(this.today.slice(0, 7)) ? this.today : this.clampToMonth(this.today, this.viewMonth);
    }
  },
  methods: {
    // the first day of a month grid: the start of the week containing the 1st of the month
    gridStartFor(month) {
      const first = toDate(month);
      return addDays(toIso(first), -((first.getDay() - this.firstDayOfWeek + 7) % 7));
    },
    // the 6 weeks of one month grid
    makeWeeks(month, gridIndex) {
      const gridStart = this.gridStartFor(month);
      return Array.from({ length: ROWS }, (row, rowIndex) => {
        const days = Array.from({ length: 7 }, (column, columnIndex) => this.makeDay(addDays(gridStart, rowIndex * 7 + columnIndex), month, gridIndex));
        const thursday = days.find((day) => toDate(day.date).getDay() === 4);
        return {
          key: days[0].date,
          number: isoWeek(toDate(thursday.date)),
          days
        };
      });
    },
    makeDay(date, month, gridIndex) {
      const dayMonth = date.slice(0, 7);
      const outside = dayMonth !== month;
      const bounds = this.rangeBounds;
      const isRangeStart = !!bounds && date === bounds[0];
      const isRangeEnd = !!bounds && date === bounds[1];
      const inRange = !!bounds && date > bounds[0] && date < bounds[1];
      const selected = this.range ? isRangeStart || isRangeEnd : this.selectedDates.includes(date);
      return {
        date,
        day: parseInt(date.slice(8), 10),
        label: this.formatters.day.format(toDate(date)),
        outside,
        // between two grids the outside days would repeat the neighbouring month's days: only the leading days of
        // the first grid and the trailing days of the last one are shown
        shown: !outside || this.showOutsideDays && (dayMonth < month ? gridIndex === 0 : gridIndex === this.monthCount - 1),
        today: date === this.today,
        disabled: this.isDateDisabled(date) || this.isOutsidePendingRange(date),
        selected,
        rangeStart: isRangeStart,
        rangeEnd: isRangeEnd,
        inRange,
        // the soft background joining the days of a range (none for a one-day range)
        band: !!bounds && bounds[0] !== bounds[1] && (inRange || isRangeStart || isRangeEnd)
      };
    },
    isDateDisabled(date) {
      if (this.disabled || this.min && date < this.min || this.max && date > this.max) {
        return true;
      }
      if (typeof this.disabledDates === "function") {
        return !!this.disabledDates(date);
      }
      return Array.isArray(this.disabledDates) && this.disabledDates.includes(date);
    },
    // while picking a range: whether the date can't end it (too short or too long, or across a disabled date)
    isOutsidePendingRange(date) {
      const start = this.rangeStart;
      if (!this.range || !start || date === start) {
        return false;
      }
      const length = Math.abs(daysBetween(start, date)) + 1;
      if (this.minRange && length < this.minRange || this.maxRange && length > this.maxRange) {
        return true;
      }
      const blockers = this.rangeBlockers;
      return !!blockers && (!!blockers.after && date >= blockers.after || !!blockers.before && date <= blockers.before);
    },
    isMonthVisible(month) {
      return month >= this.viewMonth && month <= this.lastViewMonth;
    },
    // the first month to show so that the given month is preceded by months-before months
    startMonthFor(month) {
      const before = Math.min(Math.max(parseInt(this.monthsBefore, 10) || 0, 0), this.monthCount - 1);
      return addMonths(`${month}-01`, -before).slice(0, 7);
    },
    // shifts the view as little as possible to bring the month of the given date into it
    showDate(date) {
      const month = date.slice(0, 7);
      if (month < this.viewMonth) {
        this.setViewMonth(month);
      } else if (month > this.lastViewMonth) {
        this.setViewMonth(addMonths(`${month}-01`, 1 - this.monthCount).slice(0, 7));
      }
    },
    cellCssClasses(day) {
      return [
        `${this.baseCss}-cell`,
        day.outside ? `${this.baseCss}-cell-outside` : null,
        "relative",
        "p-0",
        "text-center"
      ];
    },
    bandCssClasses(day) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-band`,
        day.rangeStart ? `${baseCss}-band-start` : null,
        day.rangeEnd ? `${baseCss}-band-end` : null,
        this.makeUiColorVariant(this.color, "soft"),
        "absolute"
      ];
    },
    dayCssClasses(day) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-day`,
        day.selected ? [`${baseCss}-day-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        day.inRange ? `${baseCss}-day-in-range` : null,
        day.today ? `${baseCss}-day-today` : null,
        day.outside ? `${baseCss}-day-outside` : null,
        day.disabled ? `${baseCss}-day-disabled` : "cursor-pointer",
        this.makeBorderRadius(this.roundness),
        "relative",
        "transition-all",
        "transition-duration-100"
      ];
    },
    // the given day of month in another month, clamped to its length
    clampToMonth(date, month) {
      const length = daysInMonth(parseInt(month.slice(0, 4), 10), parseInt(month.slice(5), 10));
      return `${month}-${pad$1(Math.min(parseInt(date.slice(8), 10), length))}`;
    },
    setViewMonth(month, emit = true) {
      if (month === this.viewMonth) {
        return;
      }
      this.viewMonth = month;
      if (!this.isMonthVisible(this.focusedDate.slice(0, 7))) {
        this.focusedDate = this.clampToMonth(this.focusedDate, month);
      }
      if (emit) {
        this.$emit("update:month", month);
      }
    },
    moveMonth(months) {
      this.setViewMonth(addMonths(`${this.viewMonth}-01`, months).slice(0, 7));
    },
    select(day) {
      if (day.disabled || this.inert) {
        return;
      }
      this.focusedDate = day.date;
      if (day.outside) {
        this.showDate(day.date);
      }
      if (!this.range) {
        this.$emit("update:value", day.date);
        return;
      }
      if (!this.rangeStart) {
        this.rangeStart = day.date;
        return;
      }
      if (day.date === this.rangeStart && this.minRange > 1) {
        this.cancelRange();
        return;
      }
      const range = [this.rangeStart, day.date].sort();
      this.rangeStart = null;
      this.hoverDate = null;
      this.$emit("update:value", range);
    },
    // roving focus over the days (wai-aria date picker grid pattern)
    onKeyDown($event) {
      const date = this.focusedDate;
      const weekday = (toDate(date).getDay() - this.firstDayOfWeek + 7) % 7;
      const moves = {
        ArrowLeft: () => addDays(date, -1),
        ArrowRight: () => addDays(date, 1),
        ArrowUp: () => addDays(date, -7),
        ArrowDown: () => addDays(date, 7),
        Home: () => addDays(date, -weekday),
        End: () => addDays(date, 6 - weekday),
        PageUp: () => addMonths(date, $event.shiftKey ? -12 : -1),
        PageDown: () => addMonths(date, $event.shiftKey ? 12 : 1)
      };
      if (moves[$event.key]) {
        $event.preventDefault();
        this.focusDate(moves[$event.key]());
        return;
      }
      if ($event.key === "Escape" && this.rangeStart) {
        $event.preventDefault();
        this.cancelRange();
      }
    },
    // public: drops a half-picked range (also Escape, the month/year picker, clicking the start again)
    cancelRange() {
      this.rangeStart = null;
      this.hoverDate = null;
    },
    formatYear(year) {
      return this.formatters.year.format(new Date(year, 0, 1));
    },
    // the title of a month grid: its year's months
    openMonthsView(month) {
      this.cancelRange();
      this.pickerYear = parseInt(month.slice(0, 4), 10);
      this.focusedPickerValue = month;
      this.view = "months";
      this.$nextTick(() => this.focusPicker());
    },
    // the year in the months view's title: 12 years around it
    openYearsView() {
      this.pickerYearStart = Math.floor(this.pickerYear / PICKER_ITEMS) * PICKER_ITEMS;
      this.focusedPickerValue = String(this.pickerYear);
      this.view = "years";
      this.$nextTick(() => this.focusPicker());
    },
    closePicker() {
      this.view = "days";
      this.$nextTick(() => this.focus());
    },
    // a year opens its months, a month its days
    selectPickerItem(item) {
      if (item.disabled || this.inert) {
        return;
      }
      if (this.view === "years") {
        this.pickerYear = parseInt(item.value, 10);
        this.focusedPickerValue = `${item.value}-${this.viewMonth.slice(5)}`;
        this.view = "months";
        this.$nextTick(() => this.focusPicker());
        return;
      }
      this.setViewMonth(item.value);
      this.focusedDate = this.clampToMonth(this.focusedDate, item.value);
      this.closePicker();
    },
    // the previous/next buttons: a year in the months view, 12 years in the years view
    movePicker(direction) {
      if (this.view === "months") {
        this.pickerYear += direction;
        this.focusedPickerValue = `${this.pickerYear}-${this.focusedPickerValue.slice(5)}`;
      } else {
        this.pickerYearStart += direction * PICKER_ITEMS;
        this.focusedPickerValue = String(parseInt(this.focusedPickerValue, 10) + direction * PICKER_ITEMS);
      }
    },
    onPickerKeyDown($event) {
      const steps = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -PICKER_COLUMNS,
        ArrowDown: PICKER_COLUMNS,
        PageUp: -PICKER_ITEMS,
        PageDown: PICKER_ITEMS
      };
      if ($event.key === "Escape") {
        $event.preventDefault();
        if (this.view === "years") {
          this.openMonthsView(`${this.pickerYear}-${this.viewMonth.slice(5)}`);
        } else {
          this.closePicker();
        }
        return;
      }
      const step = steps[$event.key];
      if (!step) {
        return;
      }
      $event.preventDefault();
      if (this.view === "months") {
        const month = addMonths(`${this.focusedPickerValue}-01`, step).slice(0, 7);
        this.pickerYear = parseInt(month.slice(0, 4), 10);
        this.focusedPickerValue = month;
      } else {
        const year = parseInt(this.focusedPickerValue, 10) + step;
        this.pickerYearStart = Math.floor(year / PICKER_ITEMS) * PICKER_ITEMS;
        this.focusedPickerValue = String(year);
      }
      this.$nextTick(() => this.focusPicker());
    },
    focusPicker() {
      const button = this.$el.querySelector(`button[data-picker-value="${this.focusedPickerValue}"]`);
      if (button) {
        button.focus();
      }
    },
    pickerItemCssClasses(item) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-picker-item`,
        item.selected ? [`${baseCss}-day-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        item.current ? `${baseCss}-day-today` : null,
        item.disabled ? `${baseCss}-day-disabled` : "cursor-pointer",
        this.makeBorderRadius(this.roundness === "full" ? "xl" : this.roundness),
        "transition-all",
        "transition-duration-100"
      ];
    },
    focusDate(date) {
      if (this.min && date < this.min || this.max && date > this.max) {
        return;
      }
      this.showDate(date);
      this.focusedDate = date;
      if (this.rangeStart) {
        this.hoverDate = date;
      }
      this.$nextTick(() => this.focus());
    },
    // public: focuses the current day button (the selected date, today or the last focused day), or in the
    // month/year picker its current item
    focus() {
      if (this.view !== "days") {
        this.focusPicker();
        return;
      }
      const button = this.$el.querySelector(`button[data-date="${this.focusedDate}"]`);
      if (button) {
        button.focus();
      }
    }
  }
};
const _hoisted_1$F = ["id", "aria-live", "disabled", "onClick"];
const _hoisted_2$l = ["id", "aria-live"];
const _hoisted_3$f = ["aria-labelledby", "aria-multiselectable"];
const _hoisted_4$a = ["abbr"];
const _hoisted_5$8 = ["aria-selected"];
const _hoisted_6$7 = ["data-date", "tabindex", "aria-disabled", "aria-current", "aria-label", "onClick", "onFocus", "onMouseenter"];
const _hoisted_7$5 = ["id"];
const _hoisted_8$5 = ["id"];
const _hoisted_9$2 = ["aria-labelledby"];
const _hoisted_10$2 = ["aria-selected"];
const _hoisted_11$1 = ["data-picker-value", "tabindex", "aria-disabled", "aria-current", "aria-label", "onClick", "onFocus"];
function _sfc_render$1n(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    id: $data.id,
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $data.view === "days" ? (openBlock(), createElementBlock("div", {
        key: 0,
        class: normalizeClass($options.monthsCssClasses),
        onMouseleave: _cache[3] || (_cache[3] = ($event) => $data.hoverDate = null)
      }, [
        (openBlock(true), createElementBlock(Fragment, null, renderList($options.grids, (grid, gridIndex) => {
          return openBlock(), createElementBlock("div", {
            key: grid.month,
            class: normalizeClass($options.monthCssClasses)
          }, [
            createElementVNode("div", {
              class: normalizeClass($options.headerCssClasses)
            }, [
              createVNode(_component_bc_btn, {
                onClick: _cache[0] || (_cache[0] = ($event) => $options.moveMonth(-1)),
                "aria-label": $options.currentLabels.prev,
                "aria-hidden": gridIndex > 0 ? "true" : null,
                tabindex: gridIndex > 0 ? -1 : null,
                disabled: $props.disabled || $options.prevDisabled || gridIndex > 0,
                icon: $props.icons.prev,
                "icon-provider": $props.iconProvider,
                color: $props.color,
                size: $props.size,
                roundness: $props.roundness,
                class: normalizeClass([gridIndex > 0 ? "invisible" : null]),
                variant: "ghost",
                elevation: "none"
              }, null, 8, ["aria-label", "aria-hidden", "tabindex", "disabled", "icon", "icon-provider", "color", "size", "roundness", "class"]),
              $props.monthYearPicker ? (openBlock(), createElementBlock("button", {
                key: 0,
                type: "button",
                id: `${$data.id}-title-${gridIndex}`,
                class: normalizeClass([$options.titleCssClasses, $options.titleButtonCssClasses]),
                "aria-live": gridIndex === 0 ? "polite" : null,
                disabled: $props.disabled,
                onClick: ($event) => $options.openMonthsView(grid.month)
              }, toDisplayString(grid.title), 11, _hoisted_1$F)) : (openBlock(), createElementBlock("div", {
                key: 1,
                id: `${$data.id}-title-${gridIndex}`,
                class: normalizeClass($options.titleCssClasses),
                "aria-live": gridIndex === 0 ? "polite" : null
              }, toDisplayString(grid.title), 11, _hoisted_2$l)),
              createVNode(_component_bc_btn, {
                onClick: _cache[1] || (_cache[1] = ($event) => $options.moveMonth(1)),
                "aria-label": $options.currentLabels.next,
                "aria-hidden": gridIndex < $options.grids.length - 1 ? "true" : null,
                tabindex: gridIndex < $options.grids.length - 1 ? -1 : null,
                disabled: $props.disabled || $options.nextDisabled || gridIndex < $options.grids.length - 1,
                icon: $props.icons.next,
                "icon-provider": $props.iconProvider,
                color: $props.color,
                size: $props.size,
                roundness: $props.roundness,
                class: normalizeClass([gridIndex < $options.grids.length - 1 ? "invisible" : null]),
                variant: "ghost",
                elevation: "none"
              }, null, 8, ["aria-label", "aria-hidden", "tabindex", "disabled", "icon", "icon-provider", "color", "size", "roundness", "class"])
            ], 2),
            createElementVNode("table", {
              role: "grid",
              "aria-labelledby": `${$data.id}-title-${gridIndex}`,
              "aria-multiselectable": $props.range ? "true" : null,
              class: normalizeClass($options.tableCssClasses),
              onKeydown: _cache[2] || (_cache[2] = (...args) => $options.onKeyDown && $options.onKeyDown(...args))
            }, [
              createElementVNode("thead", null, [
                createElementVNode("tr", null, [
                  $props.showWeekNumbers ? (openBlock(), createElementBlock("th", {
                    key: 0,
                    scope: "col",
                    class: normalizeClass([`${$data.baseCss}-week-number`, "opacity-50", "font-medium", "pb-1"])
                  }, toDisplayString($options.currentLabels.week), 3)) : createCommentVNode("", true),
                  (openBlock(true), createElementBlock(Fragment, null, renderList($options.weekdays, (weekday) => {
                    return openBlock(), createElementBlock("th", {
                      key: weekday.index,
                      scope: "col",
                      abbr: weekday.long,
                      class: normalizeClass([`${$data.baseCss}-weekday`, "opacity-60", "font-medium", "pb-1"])
                    }, toDisplayString(weekday.short), 11, _hoisted_4$a);
                  }), 128))
                ])
              ]),
              createElementVNode("tbody", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(grid.weeks, (week) => {
                  return openBlock(), createElementBlock("tr", {
                    key: week.key
                  }, [
                    $props.showWeekNumbers ? (openBlock(), createElementBlock("td", {
                      key: 0,
                      class: normalizeClass([`${$data.baseCss}-week-number`, "opacity-50", "text-center"])
                    }, toDisplayString(week.number), 3)) : createCommentVNode("", true),
                    (openBlock(true), createElementBlock(Fragment, null, renderList(week.days, (day) => {
                      return openBlock(), createElementBlock("td", {
                        key: day.date,
                        role: "gridcell",
                        "aria-selected": day.selected ? "true" : "false",
                        class: normalizeClass($options.cellCssClasses(day))
                      }, [
                        day.band && day.shown ? (openBlock(), createElementBlock("span", {
                          key: 0,
                          class: normalizeClass($options.bandCssClasses(day)),
                          "aria-hidden": "true"
                        }, null, 2)) : createCommentVNode("", true),
                        day.shown ? (openBlock(), createElementBlock("button", {
                          key: 1,
                          type: "button",
                          "data-date": day.date,
                          tabindex: day.date === $data.focusedDate ? 0 : -1,
                          "aria-disabled": day.disabled ? "true" : null,
                          "aria-current": day.today ? "date" : null,
                          "aria-label": day.label,
                          class: normalizeClass($options.dayCssClasses(day)),
                          onClick: ($event) => $options.select(day),
                          onFocus: ($event) => $data.focusedDate = day.date,
                          onMouseenter: ($event) => $data.hoverDate = day.date
                        }, [
                          renderSlot(_ctx.$slots, "day", mergeProps({ ref_for: true }, day), () => [
                            createTextVNode(toDisplayString(day.day), 1)
                          ])
                        ], 42, _hoisted_6$7)) : createCommentVNode("", true)
                      ], 10, _hoisted_5$8);
                    }), 128))
                  ]);
                }), 128))
              ])
            ], 42, _hoisted_3$f)
          ], 2);
        }), 128))
      ], 34)) : (openBlock(), createElementBlock("div", {
        key: 1,
        class: normalizeClass([`${$data.baseCss}-picker`])
      }, [
        createElementVNode("div", {
          class: normalizeClass($options.headerCssClasses)
        }, [
          createVNode(_component_bc_btn, {
            onClick: _cache[4] || (_cache[4] = ($event) => $options.movePicker(-1)),
            "aria-label": $data.view === "months" ? $options.currentLabels.prevYear : $options.currentLabels.prevYears,
            disabled: $props.disabled || $options.pickerPrevDisabled,
            icon: $props.icons.prev,
            "icon-provider": $props.iconProvider,
            color: $props.color,
            size: $props.size,
            roundness: $props.roundness,
            variant: "ghost",
            elevation: "none"
          }, null, 8, ["aria-label", "disabled", "icon", "icon-provider", "color", "size", "roundness"]),
          $data.view === "months" ? (openBlock(), createElementBlock("button", {
            key: 0,
            type: "button",
            id: `${$data.id}-title-picker`,
            class: normalizeClass([$options.titleCssClasses, $options.titleButtonCssClasses]),
            "aria-live": "polite",
            onClick: _cache[5] || (_cache[5] = (...args) => $options.openYearsView && $options.openYearsView(...args))
          }, toDisplayString($options.pickerTitle), 11, _hoisted_7$5)) : (openBlock(), createElementBlock("div", {
            key: 1,
            id: `${$data.id}-title-picker`,
            class: normalizeClass($options.titleCssClasses),
            "aria-live": "polite"
          }, toDisplayString($options.pickerTitle), 11, _hoisted_8$5)),
          createVNode(_component_bc_btn, {
            onClick: _cache[6] || (_cache[6] = ($event) => $options.movePicker(1)),
            "aria-label": $data.view === "months" ? $options.currentLabels.nextYear : $options.currentLabels.nextYears,
            disabled: $props.disabled || $options.pickerNextDisabled,
            icon: $props.icons.next,
            "icon-provider": $props.iconProvider,
            color: $props.color,
            size: $props.size,
            roundness: $props.roundness,
            variant: "ghost",
            elevation: "none"
          }, null, 8, ["aria-label", "disabled", "icon", "icon-provider", "color", "size", "roundness"])
        ], 2),
        createElementVNode("table", {
          role: "grid",
          "aria-labelledby": `${$data.id}-title-picker`,
          class: normalizeClass([$options.tableCssClasses, `${$data.baseCss}-picker-table`]),
          onKeydown: _cache[7] || (_cache[7] = (...args) => $options.onPickerKeyDown && $options.onPickerKeyDown(...args))
        }, [
          createElementVNode("tbody", null, [
            (openBlock(true), createElementBlock(Fragment, null, renderList($options.pickerRows, (row, rowIndex) => {
              return openBlock(), createElementBlock("tr", { key: rowIndex }, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(row, (item) => {
                  return openBlock(), createElementBlock("td", {
                    key: item.value,
                    role: "gridcell",
                    "aria-selected": item.selected ? "true" : "false",
                    class: normalizeClass(["p-0", "text-center"])
                  }, [
                    createElementVNode("button", {
                      type: "button",
                      "data-picker-value": item.value,
                      tabindex: item.value === $data.focusedPickerValue ? 0 : -1,
                      "aria-disabled": item.disabled ? "true" : null,
                      "aria-current": item.current ? "date" : null,
                      "aria-label": item.ariaLabel,
                      class: normalizeClass($options.pickerItemCssClasses(item)),
                      onClick: ($event) => $options.selectPickerItem(item),
                      onFocus: ($event) => $data.focusedPickerValue = item.value
                    }, toDisplayString(item.label), 43, _hoisted_11$1)
                  ], 8, _hoisted_10$2);
                }), 128))
              ]);
            }), 128))
          ])
        ], 42, _hoisted_9$2)
      ], 2))
    ]),
    _: 3
  }, 8, ["id", "inert", "class"]);
}
const BcCalendar = /* @__PURE__ */ _export_sfc(_sfc_main$1p, [["render", _sfc_render$1n]]);
BcCalendar.install = (Vue) => {
  Vue.component(BcCalendar.name, BcCalendar);
};
const cardProps$1 = {
  props: {
    borderWidth: {
      type: [
        String,
        Number
      ],
      default: 2
    },
    elevation: {
      type: String,
      default: "md"
    },
    roundness: {
      type: String,
      default: "md"
    },
    tag: {
      type: String,
      default: "div"
    },
    to: {
      type: String
    },
    href: {
      type: String
    }
  }
};
const _sfc_main$1o = {
  name: "BcCard",
  mixins: [
    methods,
    cardProps$1
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("card")
    };
  },
  computed: {
    style() {
      return {
        borderWidth: `${this.borderWidth}px`
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        `shadow-${this.elevation}`,
        `border-round-${this.roundness}`,
        ["a", "router-link"].includes(this.tag) ? "cursor-pointer" : null,
        "border-solid"
      ];
    }
  }
};
function _sfc_render$1m(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: _ctx.tag,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.style),
    to: _ctx.to,
    href: _ctx.href
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["tag", "class", "style", "to", "href"]);
}
const BcCard = /* @__PURE__ */ _export_sfc(_sfc_main$1o, [["render", _sfc_render$1m]]);
BcCard.install = (Vue) => {
  Vue.component(BcCard.name, BcCard);
};
const cardProps = {
  props: {
    padding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    },
    tag: {
      type: String,
      default: "div"
    },
    fontSize: {
      // 'xs', 'sm', 'md' ('base'), 'lg', '3xs', '2xs', 'xs', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl'
      type: String,
      default: "sm"
    },
    xAlign: {
      type: String
    }
  }
};
const cardComputed = {
  computed: {
    cssClasses() {
      return [
        this.baseCss,
        this.padding
      ];
    }
  }
};
const _sfc_main$1n = {
  name: "BcCardActions",
  mixins: [
    cardProps,
    methods,
    cardComputed
  ],
  props: {
    color: {
      type: String,
      default: "none"
    },
    variant: {
      type: String,
      default: "solid"
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.cssClasses,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeXAlign(this.xAlign),
        `text-${this.fontSize}`,
        "select-none"
      ];
    }
  },
  data() {
    return {
      baseCss: this.componentBaseCss("card-actions")
    };
  }
};
function _sfc_render$1l(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: _ctx.tag,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["tag", "class"]);
}
const BcCardActions = /* @__PURE__ */ _export_sfc(_sfc_main$1n, [["render", _sfc_render$1l]]);
BcCardActions.install = (Vue) => {
  Vue.component(BcCardActions.name, BcCardActions);
};
const _sfc_main$1m = {
  name: "BcCardText",
  mixins: [
    methods,
    cardProps,
    cardComputed
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("card-text")
    };
  },
  computed: {
    styles() {
      return {
        height: this.height
      };
    },
    componentCssClasses() {
      const overflow = this.overflow;
      return [
        this.cssClasses,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeXAlign(this.xAlign),
        `text-${this.fontSize}`,
        overflow ? `overflow-${overflow}` : null
      ];
    }
  },
  props: {
    height: {
      type: String
    },
    overflow: {
      type: String
    },
    color: {
      type: String,
      default: "none"
    },
    variant: {
      type: String,
      default: "solid"
    }
  }
};
function _sfc_render$1k(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: _ctx.tag,
    style: normalizeStyle($options.styles),
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["tag", "style", "class"]);
}
const BcCardText = /* @__PURE__ */ _export_sfc(_sfc_main$1m, [["render", _sfc_render$1k]]);
BcCardText.install = (Vue) => {
  Vue.component(BcCardText.name, BcCardText);
};
const _sfc_main$1l = {
  name: "BcCardTitle",
  mixins: [
    cardProps,
    methods,
    cardComputed
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("card-title")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.cssClasses,
        this.truncate ? "truncate" : null,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeXAlign(this.xAlign),
        `font-${this.fontWeight}`,
        `text-${this.fontSize}`
      ];
    }
  },
  props: {
    truncate: {
      type: Boolean,
      default: true
    },
    fontWeight: {
      type: String,
      default: "semibold"
    },
    color: {
      type: String,
      default: "none"
    },
    variant: {
      type: String,
      default: "solid"
    }
  }
};
function _sfc_render$1j(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: _ctx.tag,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["tag", "class"]);
}
const BcCardTitle = /* @__PURE__ */ _export_sfc(_sfc_main$1l, [["render", _sfc_render$1j]]);
BcCardTitle.install = (Vue) => {
  Vue.component(BcCardTitle.name, BcCardTitle);
};
const DEFAULT_LABELS$o = {
  carousel: "Carousel",
  dots: "Choose a slide",
  goTo: "Go to slide {index}",
  next: "Next slide",
  pause: "Stop automatic slide show",
  play: "Start automatic slide show",
  previous: "Previous slide",
  slide: "{index} of {total}"
};
const DRAG_THRESHOLD = 6;
const SWIPE_RATIO$1 = 0.2;
const FLING_VELOCITY$1 = 0.4;
const EDGE_RESISTANCE = 0.3;
const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
const _sfc_main$1k = {
  name: "BcCarousel",
  mixins: [
    methods
  ],
  provide() {
    return {
      bcCarousel: this
    };
  },
  data() {
    return {
      id: `bc-carousel-${this.uuid()}`,
      baseCss: this.componentBaseCss("carousel"),
      // { id, element (), props () } per slide, in DOM order
      slides: [],
      currentIndex: this.slide || 0,
      // the track's position in slides; with loop it keeps counting past the ends, so wrapping moves on instead of rewinding
      position: this.slide || 0,
      // the positions that must stay in place while the track moves (loop: slides are moved around them)
      range: [this.slide || 0, this.slide || 0],
      settleTimer: null,
      // the pointer press: { pointerId, x, y, time, lastX, lastTime, velocity, dragging }
      press: null,
      dragOffset: 0,
      playing: false,
      hovered: false,
      focusWithin: false,
      pageHidden: false,
      reducedMotion: false,
      autoplayTimer: null
    };
  },
  emits: [
    "update:slide"
  ],
  watch: {
    slide(slide) {
      if (typeof slide === "number" && slide !== this.currentIndex) {
        this.goTo(slide);
      }
    },
    autoplay(autoplay) {
      this.playing = autoplay && !this.reducedMotion;
    },
    count() {
      const index = this.normalizeIndex(this.currentIndex);
      if (index !== this.currentIndex) {
        this.jumpTo(index);
        this.$emit("update:slide", index);
      }
    },
    rotating() {
      this.scheduleAutoplay();
    },
    currentIndex() {
      this.scheduleAutoplay();
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$o,
        ...this.labels
      };
    },
    count() {
      return this.slides.length;
    },
    isFade() {
      return this.transition === "fade";
    },
    perView() {
      return this.isFade ? 1 : Math.max(1, Math.min(Math.floor(this.slidesPerView) || 1, this.count || 1));
    },
    canLoop() {
      return this.loop && this.count > this.perView;
    },
    maxIndex() {
      return this.canLoop ? this.count - 1 : Math.max(0, this.count - this.perView);
    },
    // the dots: one per position the carousel can rest at
    positions() {
      return Array.from({ length: this.maxIndex + 1 }, (item, index) => index);
    },
    canGoPrevious() {
      return this.canLoop || this.currentIndex > 0;
    },
    canGoNext() {
      return this.canLoop || this.currentIndex < this.maxIndex;
    },
    // data-no-swipe: bc-layout's swipe-sidebars leaves these touches alone
    canSwipe() {
      return this.swipe && this.maxIndex > 0 && !this.disabled;
    },
    hasControls() {
      return this.autoplay || this.dots && this.maxIndex > 0;
    },
    // autoplay is running now (it waits while hovered, focused, dragged or the page is hidden)
    rotating() {
      return this.playing && this.maxIndex > 0 && !this.disabled && !(this.pauseOnHover && this.hovered) && !this.focusWithin && !this.pageHidden && !(this.press && this.press.dragging);
    },
    // loop: the first position of the slide window around range, which decides where each slide sits
    windowStart() {
      const [from, to] = this.range;
      const free = this.count - (to - from + this.perView);
      return free < 0 ? from : from - Math.floor(free / 2);
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        `${baseCss}-transition-${this.isFade ? "fade" : "slide"}`,
        this.disabled ? `${baseCss}-disabled` : null,
        this.press && this.press.dragging ? `${baseCss}-dragging` : null,
        "block",
        "relative"
      ];
    },
    componentStyle() {
      const color = this.color;
      return {
        "--bc-carousel-per-view": this.perView,
        "--bc-carousel-gap": `${this.isFade ? 0 : this.gap}px`,
        "--bc-carousel-duration": `${this.duration}ms`,
        "--bc-carousel-accent-light": `var(--bg-${color}-solid)`,
        "--bc-carousel-accent-dark": `var(--bg-${color}-solid-dark)`
      };
    },
    controlsCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-controls`,
        this.dotsInside ? [`${baseCss}-controls-inside`, "absolute"] : "mt-2",
        "flex",
        "align-items-center",
        "justify-content-center"
      ];
    },
    viewportCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-viewport`,
        this.canSwipe ? `${baseCss}-viewport-swipe` : null,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        "relative",
        "overflow-hidden"
      ];
    },
    viewportStyle() {
      return {
        height: this.height
      };
    },
    trackCssClasses() {
      return [
        `${this.baseCss}-track`,
        "h-full"
      ];
    },
    trackStyle() {
      if (this.isFade) {
        return null;
      }
      const offset = this.dragOffset ? ` + ${this.dragOffset}px` : "";
      return {
        transform: `translate3d(calc(${-this.position} * var(--bc-carousel-step)${offset}), 0, 0)`
      };
    }
  },
  props: {
    arrows: {
      type: Boolean,
      default: true
    },
    autoplay: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dots: {
      type: Boolean,
      default: true
    },
    dotsInside: {
      type: Boolean,
      default: false
    },
    duration: {
      type: Number,
      default: 400
    },
    elevation: {
      type: String,
      default: "none"
    },
    gap: {
      type: Number,
      default: 0
    },
    height: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    interval: {
      type: Number,
      default: 5e3
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    loop: {
      type: Boolean,
      default: false
    },
    nextIcon: {
      type: String,
      default: "chevron-right"
    },
    pauseIcon: {
      type: String,
      default: "pause"
    },
    pauseOnHover: {
      type: Boolean,
      default: false
    },
    playIcon: {
      type: String,
      default: "play"
    },
    previousIcon: {
      type: String,
      default: "chevron-left"
    },
    roundness: {
      type: String,
      default: "md"
    },
    slide: {
      type: Number,
      default: 0
    },
    slidesPerView: {
      type: Number,
      default: 1
    },
    swipe: {
      type: Boolean,
      default: true
    },
    transition: {
      type: String,
      default: "slide",
      validator: (value) => ["slide", "fade"].includes(value)
    }
  },
  mounted() {
    this.reducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    this.playing = this.autoplay && !this.reducedMotion;
    this.pageHidden = document.hidden;
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  },
  beforeUnmount() {
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    clearTimeout(this.autoplayTimer);
    clearTimeout(this.settleTimer);
    this.endPress();
  },
  methods: {
    // slides (bc-carousel-slide) register themselves once mounted; kept in DOM order (v-if/v-for can mount them in any order)
    registerSlide(slide) {
      this.slides.push(slide);
      this.slides.sort((a, b) => a.element().compareDocumentPosition(b.element()) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    },
    unregisterSlide(slide) {
      this.slides = this.slides.filter((item) => item.id !== slide.id);
    },
    slideIndex(id) {
      return this.slides.findIndex((slide) => slide.id === id);
    },
    isSlideVisible(index) {
      if (index < 0) {
        return false;
      }
      const offset = this.canLoop ? this.mod(index - this.currentIndex, this.count) : index - this.currentIndex;
      return offset >= 0 && offset < this.perView;
    },
    slideAttrs(index, label) {
      return {
        role: "group",
        "aria-roledescription": "slide",
        "aria-label": label || this.format(this.currentLabels.slide, { index: index + 1, total: this.count }),
        inert: this.isSlideVisible(index) ? null : ""
      };
    },
    slideCssClasses(index) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-slide`,
        this.isSlideVisible(index) ? `${baseCss}-slide-visible` : null,
        index === this.currentIndex ? `${baseCss}-slide-current` : null,
        "relative"
      ];
    },
    // loop: slides outside the window move a whole round (count slides) forwards or backwards
    slideStyle(index) {
      if (!this.canLoop || this.isFade || index < 0) {
        return null;
      }
      const shift = Math.ceil((this.windowStart - index) / this.count) * this.count;
      return shift ? { transform: `translate3d(calc(${shift} * (100% + var(--bc-carousel-gap))), 0, 0)` } : null;
    },
    dotCssClasses(position) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-dot`,
        position === this.currentIndex ? `${baseCss}-dot-active` : null,
        "flex",
        "align-items-center",
        "justify-content-center",
        "cursor-pointer"
      ];
    },
    format(text, values) {
      return String(text).replace(/\{(\w+)\}/g, (match, key) => values[key] !== void 0 ? values[key] : match);
    },
    mod(value, total) {
      return total ? (value % total + total) % total : 0;
    },
    normalizeIndex(index) {
      index = parseInt(index, 10) || 0;
      if (this.canLoop) {
        return this.mod(index, this.count);
      }
      return Math.max(0, Math.min(index, this.maxIndex));
    },
    // to an index without animating (count changes)
    jumpTo(index) {
      clearTimeout(this.settleTimer);
      this.currentIndex = index;
      this.position = index;
      this.range = [index, index];
    },
    // direction: 1/-1 for next/previous, which with loop always move that way (with two slides the shortest way is either)
    goTo(index, direction) {
      if (!this.count) {
        return;
      }
      index = this.normalizeIndex(index);
      let target = index;
      if (this.canLoop) {
        let delta = this.mod(index - this.currentIndex, this.count);
        if (direction === -1 || !direction && delta > this.count / 2) {
          delta = delta ? delta - this.count : 0;
        }
        target = this.position + delta;
      }
      if (target === this.position && index === this.currentIndex) {
        return;
      }
      const changed = index !== this.currentIndex;
      const settling = this.settleTimer !== null;
      this.range = [
        Math.min(target, this.position, settling ? this.range[0] : Infinity),
        Math.max(target, this.position, settling ? this.range[1] : -Infinity)
      ];
      this.position = target;
      this.currentIndex = index;
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => {
        this.settleTimer = null;
        this.range = [this.position, this.position];
      }, this.reducedMotion ? 0 : this.duration + 50);
      if (changed) {
        this.$emit("update:slide", index);
      }
    },
    next(steps = 1) {
      if (this.canGoNext) {
        this.goTo(this.currentIndex + steps, 1);
      }
    },
    previous(steps = 1) {
      if (this.canGoPrevious) {
        this.goTo(this.currentIndex - steps, -1);
      }
    },
    play() {
      this.playing = true;
    },
    pause() {
      this.playing = false;
    },
    togglePlay() {
      this.playing = !this.playing;
    },
    scheduleAutoplay() {
      clearTimeout(this.autoplayTimer);
      if (this.rotating) {
        this.autoplayTimer = setTimeout(() => {
          if (this.canGoNext) {
            this.next();
          } else {
            this.goTo(0);
          }
        }, Math.max(this.interval, this.duration));
      }
    },
    onVisibilityChange() {
      this.pageHidden = document.hidden;
    },
    onPointerEnter($event) {
      this.hovered = $event.pointerType === "mouse";
    },
    // autoplay waits for keyboard focus only: a clicked arrow or dot keeps the focus, which would stop it for good
    onFocusIn($event) {
      let visible = true;
      try {
        visible = $event.target.matches(":focus-visible");
      } catch (error) {
      }
      this.focusWithin = visible;
    },
    onFocusOut($event) {
      if (!this.$el.contains($event.relatedTarget)) {
        this.focusWithin = false;
      }
    },
    onKeyDown($event) {
      if (this.disabled || $event.defaultPrevented || $event.altKey || $event.ctrlKey || $event.metaKey || $event.target.closest && $event.target.closest(EDITABLE)) {
        return;
      }
      const keys = {
        ArrowLeft: () => this.previous(),
        ArrowRight: () => this.next(),
        Home: () => this.goTo(0, -1),
        End: () => this.goTo(this.maxIndex, 1)
      };
      if (keys[$event.key] && this.maxIndex > 0) {
        $event.preventDefault();
        keys[$event.key]();
      }
    },
    // native image/link drags would take the pointer over
    onDragStart($event) {
      if (this.canSwipe) {
        $event.preventDefault();
      }
    },
    onPointerDown($event) {
      if (!this.canSwipe || this.press || $event.pointerType === "mouse" && $event.button !== 0 || $event.target.closest(`.${this.baseCss}-arrow, .${this.baseCss}-controls, ${EDITABLE}`)) {
        return;
      }
      this.press = {
        pointerId: $event.pointerId,
        x: $event.clientX,
        y: $event.clientY,
        lastX: $event.clientX,
        lastTime: $event.timeStamp,
        velocity: 0,
        dragging: false
      };
      window.addEventListener("pointermove", this.onPointerMove);
      window.addEventListener("pointerup", this.onPointerUp);
      window.addEventListener("pointercancel", this.onPointerCancel);
    },
    onPointerMove($event) {
      const press = this.press;
      if (!press || $event.pointerId !== press.pointerId) {
        return;
      }
      const dx = $event.clientX - press.x;
      const dy = $event.clientY - press.y;
      if (!press.dragging) {
        if (Math.abs(dy) > DRAG_THRESHOLD && Math.abs(dy) >= Math.abs(dx)) {
          this.endPress();
          return;
        }
        if (Math.abs(dx) <= DRAG_THRESHOLD) {
          return;
        }
        press.dragging = true;
        this.$refs.viewport.setPointerCapture(press.pointerId);
        clearTimeout(this.settleTimer);
        this.settleTimer = null;
        this.range = [this.position, this.position];
      }
      const elapsed = $event.timeStamp - press.lastTime;
      if (elapsed > 0) {
        press.velocity = ($event.clientX - press.lastX) / elapsed;
      }
      press.lastX = $event.clientX;
      press.lastTime = $event.timeStamp;
      if (!this.isFade) {
        const atEdge = !this.canLoop && (dx > 0 && this.currentIndex === 0 || dx < 0 && this.currentIndex === this.maxIndex);
        this.dragOffset = atEdge ? dx * EDGE_RESISTANCE : dx;
      }
    },
    onPointerUp($event) {
      const press = this.press;
      if (!press || $event.pointerId !== press.pointerId) {
        return;
      }
      if (press.dragging) {
        const dx = $event.clientX - press.x;
        const width = this.$refs.viewport.clientWidth / this.perView;
        const velocity = $event.timeStamp - press.lastTime > 100 ? 0 : press.velocity;
        let steps = 0;
        if (Math.abs(dx) > width * SWIPE_RATIO$1 || Math.abs(velocity) > FLING_VELOCITY$1) {
          steps = this.isFade ? 1 : Math.max(1, Math.round(Math.abs(dx) / width));
        }
        const direction = dx !== 0 ? dx < 0 ? 1 : -1 : velocity < 0 ? 1 : -1;
        this.blockClick();
        this.dragOffset = 0;
        if (steps) {
          if (direction === 1) {
            this.next(steps);
          } else {
            this.previous(steps);
          }
        }
      }
      this.endPress();
    },
    onPointerCancel() {
      this.dragOffset = 0;
      this.endPress();
    },
    endPress() {
      window.removeEventListener("pointermove", this.onPointerMove);
      window.removeEventListener("pointerup", this.onPointerUp);
      window.removeEventListener("pointercancel", this.onPointerCancel);
      this.press = null;
    },
    // the click ending a drag must not open a link or a button in the slide
    blockClick() {
      const block = ($event) => {
        $event.preventDefault();
        $event.stopPropagation();
      };
      window.addEventListener("click", block, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", block, { capture: true }), 0);
    }
  }
};
const _hoisted_1$E = ["id", "inert", "aria-label"];
const _hoisted_2$k = ["data-no-swipe"];
const _hoisted_3$e = ["id", "aria-live"];
const _hoisted_4$9 = ["aria-label", "title", "aria-controls", "disabled"];
const _hoisted_5$7 = ["aria-label", "title", "aria-controls", "disabled"];
const _hoisted_6$6 = ["aria-label", "title", "disabled"];
const _hoisted_7$4 = ["aria-label"];
const _hoisted_8$4 = ["aria-label", "aria-current", "disabled", "onClick"];
function _sfc_render$1i(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  return openBlock(), createElementBlock("section", {
    id: $data.id,
    inert: $props.inert || null,
    "aria-roledescription": "carousel",
    "aria-label": $options.currentLabels.carousel,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle),
    onKeydown: _cache[5] || (_cache[5] = (...args) => $options.onKeyDown && $options.onKeyDown(...args)),
    onFocusin: _cache[6] || (_cache[6] = (...args) => $options.onFocusIn && $options.onFocusIn(...args)),
    onFocusout: _cache[7] || (_cache[7] = (...args) => $options.onFocusOut && $options.onFocusOut(...args)),
    onPointerenter: _cache[8] || (_cache[8] = (...args) => $options.onPointerEnter && $options.onPointerEnter(...args)),
    onPointerleave: _cache[9] || (_cache[9] = ($event) => $data.hovered = false)
  }, [
    createElementVNode("div", {
      ref: "viewport",
      "data-no-swipe": $options.canSwipe ? "" : null,
      class: normalizeClass($options.viewportCssClasses),
      style: normalizeStyle($options.viewportStyle),
      onPointerdown: _cache[2] || (_cache[2] = (...args) => $options.onPointerDown && $options.onPointerDown(...args)),
      onDragstart: _cache[3] || (_cache[3] = (...args) => $options.onDragStart && $options.onDragStart(...args))
    }, [
      createElementVNode("div", {
        id: `${$data.id}-slides`,
        "aria-live": $options.rotating ? "off" : "polite",
        class: normalizeClass($options.trackCssClasses),
        style: normalizeStyle($options.trackStyle)
      }, [
        renderSlot(_ctx.$slots, "default")
      ], 14, _hoisted_3$e),
      $props.arrows && $options.maxIndex > 0 ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
        createElementVNode("button", {
          type: "button",
          "aria-label": $options.currentLabels.previous,
          title: $options.currentLabels.previous,
          "aria-controls": `${$data.id}-slides`,
          disabled: $props.disabled || !$options.canGoPrevious,
          class: normalizeClass([`${$data.baseCss}-arrow`, `${$data.baseCss}-arrow-previous`, "absolute", "flex", "align-items-center", "justify-content-center", "cursor-pointer", "border-round-full"]),
          onClick: _cache[0] || (_cache[0] = ($event) => $options.previous())
        }, [
          createVNode(_component_bc_icon, {
            name: $props.previousIcon,
            provider: $props.iconProvider
          }, null, 8, ["name", "provider"])
        ], 10, _hoisted_4$9),
        createElementVNode("button", {
          type: "button",
          "aria-label": $options.currentLabels.next,
          title: $options.currentLabels.next,
          "aria-controls": `${$data.id}-slides`,
          disabled: $props.disabled || !$options.canGoNext,
          class: normalizeClass([`${$data.baseCss}-arrow`, `${$data.baseCss}-arrow-next`, "absolute", "flex", "align-items-center", "justify-content-center", "cursor-pointer", "border-round-full"]),
          onClick: _cache[1] || (_cache[1] = ($event) => $options.next())
        }, [
          createVNode(_component_bc_icon, {
            name: $props.nextIcon,
            provider: $props.iconProvider
          }, null, 8, ["name", "provider"])
        ], 10, _hoisted_5$7)
      ], 64)) : createCommentVNode("", true)
    ], 46, _hoisted_2$k),
    $options.hasControls ? (openBlock(), createElementBlock("div", {
      key: 0,
      class: normalizeClass($options.controlsCssClasses)
    }, [
      $props.autoplay ? (openBlock(), createElementBlock("button", {
        key: 0,
        type: "button",
        "aria-label": $data.playing ? $options.currentLabels.pause : $options.currentLabels.play,
        title: $data.playing ? $options.currentLabels.pause : $options.currentLabels.play,
        disabled: $props.disabled,
        class: normalizeClass([`${$data.baseCss}-rotation`, "flex", "align-items-center", "justify-content-center", "cursor-pointer", "border-round-full"]),
        onClick: _cache[4] || (_cache[4] = (...args) => $options.togglePlay && $options.togglePlay(...args))
      }, [
        createVNode(_component_bc_icon, {
          name: $data.playing ? $props.pauseIcon : $props.playIcon,
          provider: $props.iconProvider
        }, null, 8, ["name", "provider"])
      ], 10, _hoisted_6$6)) : createCommentVNode("", true),
      $props.dots && $options.maxIndex > 0 ? (openBlock(), createElementBlock("div", {
        key: 1,
        role: "group",
        "aria-label": $options.currentLabels.dots,
        class: normalizeClass([`${$data.baseCss}-dots`, "flex", "align-items-center", "flex-wrap", "justify-content-center"])
      }, [
        (openBlock(true), createElementBlock(Fragment, null, renderList($options.positions, (position) => {
          return openBlock(), createElementBlock("button", {
            key: position,
            type: "button",
            "aria-label": $options.format($options.currentLabels.goTo, { index: position + 1 }),
            "aria-current": position === $data.currentIndex ? "true" : null,
            disabled: $props.disabled,
            class: normalizeClass($options.dotCssClasses(position)),
            onClick: ($event) => $options.goTo(position)
          }, [
            createElementVNode("span", {
              class: normalizeClass([`${$data.baseCss}-dot-mark`, "block", "border-round-full"])
            }, null, 2)
          ], 10, _hoisted_8$4);
        }), 128))
      ], 10, _hoisted_7$4)) : createCommentVNode("", true)
    ], 2)) : createCommentVNode("", true)
  ], 46, _hoisted_1$E);
}
const BcCarousel = /* @__PURE__ */ _export_sfc(_sfc_main$1k, [["render", _sfc_render$1i]]);
BcCarousel.install = (Vue) => {
  Vue.component(BcCarousel.name, BcCarousel);
};
const _sfc_main$1j = {
  name: "BcCarouselSlide",
  mixins: [
    methods
  ],
  inject: {
    carousel: {
      from: "bcCarousel",
      default: null
    }
  },
  data() {
    return {
      id: `bc-carousel-slide-${this.uuid()}`,
      baseCss: this.componentBaseCss("carousel-slide"),
      // what the carousel keeps of this slide (a plain object, not the component)
      registration: null
    };
  },
  computed: {
    index() {
      return this.carousel ? this.carousel.slideIndex(this.id) : -1;
    },
    slideAttrs() {
      return this.carousel ? this.carousel.slideAttrs(this.index, this.label) : null;
    },
    componentCssClasses() {
      return this.carousel ? this.carousel.slideCssClasses(this.index) : [this.baseCss];
    },
    componentStyle() {
      return this.carousel ? this.carousel.slideStyle(this.index) : null;
    }
  },
  props: {
    label: {
      type: String
    }
  },
  mounted() {
    if (this.carousel) {
      this.registration = {
        id: this.id,
        element: () => this.$refs.slide
      };
      this.carousel.registerSlide(this.registration);
    }
  },
  beforeUnmount() {
    if (this.carousel && this.registration) {
      this.carousel.unregisterSlide(this.registration);
    }
  }
};
const _hoisted_1$D = ["id"];
function _sfc_render$1h(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("div", mergeProps({
    ref: "slide",
    id: $data.id
  }, $options.slideAttrs, {
    class: $options.componentCssClasses,
    style: $options.componentStyle
  }), [
    renderSlot(_ctx.$slots, "default")
  ], 16, _hoisted_1$D);
}
const BcCarouselSlide = /* @__PURE__ */ _export_sfc(_sfc_main$1j, [["render", _sfc_render$1h]]);
BcCarouselSlide.install = (Vue) => {
  Vue.component(BcCarouselSlide.name, BcCarouselSlide);
};
const _sfc_main$1i = {
  name: "BcCheckbox",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("checkbox")
    };
  },
  emits: [
    "update:checked",
    "update:indeterminate"
  ],
  props: {
    block: {
      type: Boolean,
      default: true
    },
    checked: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean
    },
    iconChecked: {
      type: String,
      default: "checkbox-marked-outline"
    },
    iconIndeterminate: {
      type: String,
      default: "checkbox-intermediate"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconUnchecked: {
      type: String,
      default: "checkbox-blank-outline"
    },
    id: {
      type: String
    },
    indeterminate: {
      type: Boolean
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labelFontWeight: {
      type: String,
      default: "normal"
    },
    labelUppercase: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    size: {
      type: String,
      default: "sm"
    }
  },
  computed: {
    componentClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        this.block ? "block" : ["inline-block", "align-middle"],
        `text-${this.size}`,
        "select-none",
        "cursor-pointer"
      ];
    },
    icons() {
      return this.indeterminate ? this.iconIndeterminate : this.checked ? this.iconChecked : this.iconUnchecked;
    },
    labelCssClasses() {
      return [
        this.labelUppercase ? "uppercase" : null,
        "truncate",
        "text-left",
        `font-${this.labelFontWeight}`
      ];
    }
  },
  methods: {
    onChange() {
      this.$emit("update:indeterminate", false);
      this.$emit("update:checked", !this.checked);
    }
  }
};
const _hoisted_1$C = ["inert"];
const _hoisted_2$j = ["checked", "disabled", "indeterminate", "name", "id"];
function _sfc_render$1g(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createElementBlock("label", {
    class: normalizeClass($options.componentClasses),
    inert: $props.inert
  }, [
    createElementVNode("input", {
      type: "checkbox",
      onChange: _cache[0] || (_cache[0] = (...args) => $options.onChange && $options.onChange(...args)),
      checked: $props.checked,
      disabled: $props.disabled,
      class: normalizeClass(["sr-only"]),
      indeterminate: $props.indeterminate,
      name: $props.name,
      id: $props.id
    }, null, 40, _hoisted_2$j),
    createVNode(_component_bc_table_layout, {
      role: "none",
      "y-align": "middle"
    }, {
      default: withCtx(() => [
        createVNode(_component_bc_table_layout_row, { role: "none" }, {
          default: withCtx(() => [
            createVNode(_component_bc_table_layout_cell, {
              role: "none",
              "aria-hidden": "true",
              class: normalizeClass([`${$data.baseCss}-icon-cell`, "p-1"]),
              "x-align": "center"
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_icon, {
                  provider: $props.iconProvider,
                  name: $options.icons
                }, null, 8, ["provider", "name"])
              ]),
              _: 1
            }, 8, ["class"]),
            createVNode(_component_bc_table_layout_cell, {
              role: "none",
              class: normalizeClass(["p-1", "pl-0", $props.label ? null : ["pointer-events-none", "invisible"]])
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_container, {
                  class: normalizeClass($options.labelCssClasses),
                  textContent: toDisplayString($props.label)
                }, null, 8, ["class", "textContent"])
              ]),
              _: 1
            }, 8, ["class"])
          ]),
          _: 1
        })
      ]),
      _: 1
    })
  ], 10, _hoisted_1$C);
}
const BcCheckbox = /* @__PURE__ */ _export_sfc(_sfc_main$1i, [["render", _sfc_render$1g]]);
BcCheckbox.install = (Vue) => {
  Vue.component(BcCheckbox.name, BcCheckbox);
};
const DEFAULT_LABELS$n = {
  selectAll: "Select all"
};
const _sfc_main$1h = {
  name: "BcCheckboxGroup",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("checkbox-group")
    };
  },
  emits: [
    "update:value"
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? "block" : ["inline-block", "align-middle"],
        this.disabled && !this.inert ? "disabled" : null,
        `text-${this.xAlign}`,
        "bc-container"
      ];
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$n,
        ...this.labels
      };
    },
    // strings/numbers become { value, label }
    normalizedItems() {
      return this.items.map((item) => {
        if (item !== null && typeof item === "object") {
          return {
            ...item,
            label: item.label !== void 0 ? item.label : String(item.value)
          };
        }
        return {
          value: item,
          label: String(item)
        };
      });
    },
    selected() {
      return Array.isArray(this.value) ? this.value : [];
    },
    // the items the user can toggle (disabled ones keep their state)
    enabledItems() {
      return this.normalizedItems.filter((item) => !item.disabled);
    },
    maxReached() {
      return this.max !== void 0 && this.selected.length >= this.max;
    },
    allChecked() {
      return this.enabledItems.length > 0 && this.enabledItems.every((item) => this.isChecked(item));
    },
    someChecked() {
      return !this.allChecked && this.enabledItems.some((item) => this.isChecked(item));
    },
    // with max, select all can only clear, or check everything when that stays within max
    canSelectAll() {
      if (this.enabledItems.length === 0) {
        return false;
      }
      if (this.allChecked || this.max === void 0) {
        return true;
      }
      const disabledChecked = this.normalizedItems.filter((item) => item.disabled && this.isChecked(item)).length;
      return disabledChecked + this.enabledItems.length <= this.max;
    },
    selectAllFontWeight() {
      return this.labelFontWeight === "normal" ? "semibold" : this.labelFontWeight;
    }
  },
  props: {
    block: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    iconChecked: {
      type: String,
      default: "checkbox-marked-outline"
    },
    iconIndeterminate: {
      type: String,
      default: "checkbox-intermediate"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconUnchecked: {
      type: String,
      default: "checkbox-blank-outline"
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    labelFontWeight: {
      type: String,
      default: "normal"
    },
    labelUppercase: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    max: {
      type: Number
    },
    name: {
      type: String
    },
    selectAll: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: "sm"
    },
    value: {
      type: Array,
      default() {
        return [];
      }
    },
    vertical: {
      type: Boolean,
      default: true
    },
    xAlign: {
      type: String,
      default: "left"
    }
  },
  methods: {
    isChecked(item) {
      return this.selected.includes(item.value);
    },
    isItemDisabled(item) {
      return this.disabled || !!item.disabled || this.maxReached && !this.isChecked(item);
    },
    checkboxBindings(item) {
      return {
        label: item.label,
        title: item.label,
        name: this.name,
        checked: this.isChecked(item),
        disabled: this.isItemDisabled(item),
        block: this.vertical,
        size: this.size,
        labelFontWeight: this.labelFontWeight,
        labelUppercase: this.labelUppercase,
        iconChecked: this.iconChecked,
        iconIndeterminate: this.iconIndeterminate,
        iconUnchecked: this.iconUnchecked,
        iconProvider: this.iconProvider,
        class: [`${this.baseCss}-item`, this.vertical ? null : "mr-3"]
      };
    },
    // emitted in the items' order; values that no item has are kept at the end
    emitValues(values) {
      const known = this.normalizedItems.map((item) => item.value);
      const ordered = known.filter((value) => values.includes(value));
      const unknown = values.filter((value) => !known.includes(value));
      this.$emit("update:value", ordered.concat(unknown));
    },
    toggle(item) {
      if (this.isItemDisabled(item)) {
        return;
      }
      const values = this.isChecked(item) ? this.selected.filter((value) => value !== item.value) : this.selected.concat([item.value]);
      this.emitValues(values);
    },
    toggleAll() {
      if (this.disabled || !this.canSelectAll) {
        return;
      }
      const enabledValues = this.enabledItems.map((item) => item.value);
      const values = this.allChecked ? this.selected.filter((value) => !enabledValues.includes(value)) : this.selected.concat(enabledValues.filter((value) => !this.selected.includes(value)));
      this.emitValues(values);
    }
  }
};
const _hoisted_1$B = ["inert"];
function _sfc_render$1f(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_checkbox = resolveComponent("bc-checkbox");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createElementBlock("div", {
    role: "group",
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert
  }, [
    $props.selectAll ? (openBlock(), createBlock(_component_bc_checkbox, {
      key: 0,
      label: $options.currentLabels.selectAll,
      checked: $options.allChecked,
      indeterminate: $options.someChecked,
      disabled: $props.disabled || !$options.canSelectAll,
      block: $props.vertical,
      size: $props.size,
      "label-font-weight": $options.selectAllFontWeight,
      "label-uppercase": $props.labelUppercase,
      "icon-checked": $props.iconChecked,
      "icon-indeterminate": $props.iconIndeterminate,
      "icon-unchecked": $props.iconUnchecked,
      "icon-provider": $props.iconProvider,
      class: normalizeClass([`${$data.baseCss}-select-all`, $props.vertical ? null : "mr-3"]),
      "onUpdate:checked": $options.toggleAll
    }, null, 8, ["label", "checked", "indeterminate", "disabled", "block", "size", "label-font-weight", "label-uppercase", "icon-checked", "icon-indeterminate", "icon-unchecked", "icon-provider", "class", "onUpdate:checked"])) : createCommentVNode("", true),
    $props.selectAll && $props.vertical ? (openBlock(), createBlock(_component_bc_container, {
      key: 1,
      class: normalizeClass([`${$data.baseCss}-children`, "pl-4"])
    }, {
      default: withCtx(() => [
        (openBlock(true), createElementBlock(Fragment, null, renderList($options.normalizedItems, (item) => {
          return openBlock(), createBlock(_component_bc_checkbox, mergeProps({ ref_for: true }, $options.checkboxBindings(item), {
            key: item.value,
            "onUpdate:checked": ($event) => $options.toggle(item)
          }), null, 16, ["onUpdate:checked"]);
        }), 128))
      ]),
      _: 1
    }, 8, ["class"])) : (openBlock(true), createElementBlock(Fragment, { key: 2 }, renderList($options.normalizedItems, (item) => {
      return openBlock(), createBlock(_component_bc_checkbox, mergeProps({ ref_for: true }, $options.checkboxBindings(item), {
        key: item.value,
        "onUpdate:checked": ($event) => $options.toggle(item)
      }), null, 16, ["onUpdate:checked"]);
    }), 128))
  ], 10, _hoisted_1$B);
}
const BcCheckboxGroup = /* @__PURE__ */ _export_sfc(_sfc_main$1h, [["render", _sfc_render$1f]]);
BcCheckboxGroup.install = (Vue) => {
  Vue.component(BcCheckboxGroup.name, BcCheckboxGroup);
};
const DEFAULT_LABELS$m = {
  dismiss: "Remove"
};
const _sfc_main$1g = {
  name: "BcChip",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("chip")
    };
  },
  emits: [
    "update:visible"
  ],
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$m,
        ...this.labels
      };
    },
    componentStyle() {
      return {
        width: this.width
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? null : "align-middle",
        this.uppercase ? "uppercase" : null,
        this.disabled && !this.inert ? "disabled" : null,
        this.clickable ? ["cursor-pointer"] : ["cursor-default"],
        this.makeFontSize(this.fontSize),
        this.makeBorderRadius(this.roundness),
        this.makeUiColorVariant(this.color, this.variant),
        this.makeElevation(this.elevation),
        this.makeFontWeight(this.fontWeight),
        "overflow-hidden",
        "select-none"
      ];
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "primary"
    },
    clickable: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dismissIcon: {
      type: String,
      default: "close-circle"
    },
    dismissible: {
      type: Boolean,
      default: true
    },
    elevation: {
      type: String,
      default: "sm"
    },
    fontSize: {
      type: String,
      default: "sm"
    },
    fontWeight: {
      type: String,
      default: "normal"
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    padding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    },
    roundness: {
      type: String,
      default: "full"
    },
    tag: {
      type: String,
      default: "div"
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: "solid"
    },
    visible: {
      type: Boolean,
      default: true
    },
    width: {
      type: String
    }
  }
};
const _hoisted_1$A = ["title", "aria-label"];
function _sfc_render$1e(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_container = resolveComponent("bc-container");
  return $props.visible ? (openBlock(), createBlock(_component_bc_container, {
    key: 0,
    tag: $props.tag,
    inert: $props.inert,
    display: $props.block ? "block" : "inline-block",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, {
        role: "none",
        "y-align": "middle"
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              $props.icon ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                class: normalizeClass([`${$data.baseCss}-icon-cell`, $props.padding]),
                "x-align": "center"
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_icon, {
                    name: $props.icon,
                    provider: $props.iconProvider
                  }, null, 8, ["name", "provider"])
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                "x-align": "center",
                class: normalizeClass([$props.icon ? null : "pl-3", $props.dismissible ? null : "pr-3", "w-full", !$props.icon && !$props.dismissible ? "py-1" : null])
              }, {
                default: withCtx(() => [
                  createElementVNode("div", {
                    class: normalizeClass(["truncate", $props.width ? ["w-11", "m-auto"] : null])
                  }, [
                    renderSlot(_ctx.$slots, "default")
                  ], 2)
                ]),
                _: 3
              }, 8, ["class"]),
              $props.dismissible ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                class: normalizeClass([`${$data.baseCss}-icon-cell`, $props.padding]),
                "x-align": "center"
              }, {
                default: withCtx(() => [
                  createElementVNode("button", {
                    type: "button",
                    title: $options.currentLabels.dismiss,
                    "aria-label": $options.currentLabels.dismiss,
                    class: normalizeClass([`${$data.baseCss}-dismiss`, "cursor-pointer"]),
                    onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("update:visible", false))
                  }, [
                    createVNode(_component_bc_icon, {
                      name: $props.dismissIcon,
                      provider: $props.iconProvider
                    }, null, 8, ["name", "provider"])
                  ], 10, _hoisted_1$A)
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 3
          })
        ]),
        _: 3
      })
    ]),
    _: 3
  }, 8, ["tag", "inert", "display", "class", "style"])) : createCommentVNode("", true);
}
const BcChip = /* @__PURE__ */ _export_sfc(_sfc_main$1g, [["render", _sfc_render$1e]]);
BcChip.install = (Vue) => {
  Vue.component(BcChip.name, BcChip);
};
const _sfc_main$1f = {
  name: "BcChipInput",
  mixins: [
    methods
  ],
  data() {
    return {
      value: null,
      // the message of the last value refused by validate, shown instead of the hint until the user types again
      validationMessage: null,
      // index of the chip whose text is in the field for editing (double-click), null while adding new chips
      editingIndex: null,
      // own copy of chips: works with a plain :chips binding too, and the prop is never mutated
      currentChips: [
        ...this.chips
      ],
      baseCss: this.componentBaseCss("chip-input")
    };
  },
  computed: {
    // single-character separators (and line breaks/tabs) split pasted text; key names like 'Enter' don't
    splitPattern() {
      const characters = this.separators.filter((separator) => separator.length === 1);
      const escaped = characters.map((character) => character.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&"));
      return new RegExp([...escaped, "\\r?\\n", "\\t"].join("|"));
    },
    hasError() {
      return this.error || !!this.validationMessage;
    },
    hintText() {
      return this.validationMessage || this.hint;
    },
    labelsCssClasses() {
      return [
        "px-1",
        this.labelsUppercase ? "uppercase" : null,
        this.hasError ? `${this.baseCss}-error` : null
      ];
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null
      ];
    }
  },
  emits: [
    "update:chips",
    "add",
    "edit",
    "remove"
  ],
  watch: {
    chips(chips) {
      this.currentChips = [...chips];
      this.cancelEditing();
    }
  },
  props: {
    allowDuplicates: {
      type: Boolean,
      default: false
    },
    caseSensitive: {
      type: Boolean,
      default: true
    },
    chips: {
      type: Array,
      default() {
        return [];
      }
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dismissible: {
      type: Boolean,
      default: true
    },
    editable: {
      type: Boolean,
      default: true
    },
    error: {
      type: Boolean,
      default: false
    },
    fontSize: {
      type: String,
      default: "sm"
    },
    hint: {
      type: String
    },
    icon: {
      type: String,
      default: "tag-multiple"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    max: {
      type: Number
    },
    placeholder: {
      type: String,
      default: "Type and press Enter..."
    },
    readonly: {
      type: Boolean,
      default: false
    },
    separators: {
      type: Array,
      default() {
        return [
          "Enter",
          ","
        ];
      }
    },
    validate: {
      type: Function
    },
    variant: {
      type: String,
      default: "solid"
    }
  },
  methods: {
    onInput(value) {
      this.value = value;
      this.validationMessage = null;
    },
    onKeyDown(event) {
      if (event.key === "Escape" && this.editingIndex !== null) {
        this.cancelEditing();
        return;
      }
      if (this.separators.includes(event.key)) {
        if (this.value?.trim() || event.key.length === 1 || event.key === "Enter") {
          event.preventDefault();
        }
        this.addValue();
        return;
      }
      if (event.key === "Backspace" && !event.repeat && !this.value && this.dismissible && this.editingIndex === null && this.currentChips.length) {
        this.removeChip(this.currentChips.length - 1);
      }
    },
    onPaste(event) {
      const pasted = event.clipboardData?.getData("text") || "";
      const separators = this.splitPattern;
      if (this.editingIndex !== null || !separators.test(pasted)) {
        return;
      }
      event.preventDefault();
      const input = event.target;
      const value = this.value || "";
      const text = `${value.substring(0, input.selectionStart)}${pasted}${value.substring(input.selectionEnd)}`;
      this.addChips(text.split(separators));
      this.value = null;
    },
    addValue() {
      if (this.editingIndex !== null) {
        this.saveEditing();
        return;
      }
      if (this.addChips([this.value || ""]).length) {
        this.value = null;
      }
    },
    addChips(values) {
      const chips = [...this.currentChips];
      const added = [];
      let message = null;
      values.forEach((value) => {
        const chip = value.trim();
        const full = this.max !== void 0 && chips.length >= this.max;
        if (!chip || full || !this.allowDuplicates && this.isDuplicate(chip, chips)) {
          return;
        }
        const result = this.validate ? this.validate(chip, [...chips]) : true;
        if (result !== true) {
          message = typeof result === "string" ? result : message;
          return;
        }
        chips.push(chip);
        added.push(chip);
      });
      this.validationMessage = message;
      if (added.length) {
        this.updateChips(chips);
        added.forEach((chip, index) => {
          this.$emit("add", chip, chips.length - added.length + index);
        });
      }
      return added;
    },
    isDuplicate(chip, chips) {
      if (this.caseSensitive) {
        return chips.includes(chip);
      }
      const lowerCaseChip = chip.toLowerCase();
      return chips.some((item) => String(item).toLowerCase() === lowerCaseChip);
    },
    editChip(index) {
      if (!this.editable || this.readonly) {
        return;
      }
      this.editingIndex = index;
      this.value = this.currentChips[index];
      this.validationMessage = null;
      this.$nextTick(() => {
        const input = this.$refs.field?.$refs.input;
        if (input) {
          input.focus();
          input.select();
        }
      });
    },
    saveEditing() {
      const index = this.editingIndex;
      const previous = this.currentChips[index];
      const chip = (this.value || "").trim();
      if (!chip) {
        this.removeChip(index);
        return;
      }
      if (chip === previous) {
        this.cancelEditing();
        return;
      }
      const others = this.currentChips.filter((item, itemIndex) => itemIndex !== index);
      if (!this.allowDuplicates && this.isDuplicate(chip, others)) {
        return;
      }
      const result = this.validate ? this.validate(chip, others) : true;
      if (result !== true) {
        this.validationMessage = typeof result === "string" ? result : null;
        return;
      }
      const chips = [...this.currentChips];
      chips[index] = chip;
      this.cancelEditing();
      this.updateChips(chips);
      this.$emit("edit", chip, index, previous);
    },
    cancelEditing() {
      if (this.editingIndex === null) {
        return;
      }
      this.editingIndex = null;
      this.value = null;
      this.validationMessage = null;
    },
    removeChip(index) {
      this.cancelEditing();
      const chip = this.currentChips[index];
      this.updateChips(this.currentChips.filter((item, itemIndex) => itemIndex !== index));
      this.$emit("remove", chip, index);
    },
    updateChips(chips) {
      this.currentChips = chips;
      this.$emit("update:chips", [...chips]);
    }
  }
};
function _sfc_render$1d(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_chip = resolveComponent("bc-chip");
  const _component_bc_grid_col = resolveComponent("bc-grid-col");
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_grid = resolveComponent("bc-grid");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert || $props.disabled
  }, {
    default: withCtx(() => [
      $props.label ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 0,
        text: $props.label,
        class: normalizeClass([`${$data.baseCss}-label`, "mb-1", "text-left", $options.labelsCssClasses])
      }, null, 8, ["text", "class"])) : createCommentVNode("", true),
      createVNode(_component_bc_grid, {
        class: normalizeClass(["gap-1", "align-items-center"])
      }, {
        default: withCtx(() => [
          (openBlock(true), createElementBlock(Fragment, null, renderList($data.currentChips, (chip, index) => {
            return openBlock(), createBlock(_component_bc_grid_col, {
              key: index,
              fixed: ""
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_chip, {
                  "onUpdate:visible": ($event) => $options.removeChip(index),
                  onDblclick: ($event) => $options.editChip(index),
                  visible: "",
                  "font-size": $props.fontSize,
                  color: $props.color,
                  variant: $props.variant,
                  dismissible: $props.dismissible && !$props.readonly,
                  class: normalizeClass([index === $data.editingIndex ? "opacity-50" : null])
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(chip), 1)
                  ]),
                  _: 2
                }, 1032, ["onUpdate:visible", "onDblclick", "font-size", "color", "variant", "dismissible", "class"])
              ]),
              _: 2
            }, 1024);
          }), 128)),
          !$props.readonly ? (openBlock(), createBlock(_component_bc_grid_col, {
            key: 0,
            class: normalizeClass([`${$data.baseCss}-field`])
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_text_field, {
                ref: "field",
                value: $data.value,
                "icon-left": $props.icon,
                "icon-provider": $props.iconProvider,
                placeholder: $props.placeholder,
                error: $options.hasError,
                "onUpdate:value": $options.onInput,
                onKeydown: $options.onKeyDown,
                onPaste: $options.onPaste
              }, null, 8, ["value", "icon-left", "icon-provider", "placeholder", "error", "onUpdate:value", "onKeydown", "onPaste"])
            ]),
            _: 1
          }, 8, ["class"])) : createCommentVNode("", true)
        ]),
        _: 1
      }),
      $options.hintText ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 1,
        text: $options.hintText,
        class: normalizeClass([`${$data.baseCss}-hint`, "mt-1", "text-right", $options.labelsCssClasses])
      }, null, 8, ["text", "class"])) : createCommentVNode("", true)
    ]),
    _: 1
  }, 8, ["class", "inert"]);
}
const BcChipInput = /* @__PURE__ */ _export_sfc(_sfc_main$1f, [["render", _sfc_render$1d]]);
BcChipInput.install = (Vue) => {
  Vue.component(BcChipInput.name, BcChipInput);
};
const _sfc_main$1e = {
  name: "BcCollapsible",
  mixins: [
    methods
  ],
  data() {
    return {
      name: methods.methods.uuid(),
      baseCss: this.componentBaseCss("collapsible")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        `shadow-${this.elevation}`,
        `border-round-${this.roundness}`,
        "block",
        "bc-container",
        "overflow-hidden"
      ];
    }
  },
  props: {
    animationSpeed: {
      type: Number,
      default: 200
      // 100 - 3000
    },
    contentMaxHeight: {
      type: String
    },
    contentSize: {
      type: String,
      default: "sm"
    },
    contentPadding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "md"
    },
    headerFontWeight: {
      type: String,
      default: "semibold"
    },
    headerSize: {
      type: String,
      default: "sm"
    },
    iconCollapse: {
      type: String,
      default: "chevron-up"
    },
    iconExpand: {
      type: String,
      default: "chevron-down"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    multiple: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: "md"
    }
  }
};
const _hoisted_1$z = ["inert"];
function _sfc_render$1c(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert
  }, [
    createElementVNode("ul", null, [
      renderSlot(_ctx.$slots, "default")
    ])
  ], 10, _hoisted_1$z);
}
const BcCollapsible = /* @__PURE__ */ _export_sfc(_sfc_main$1e, [["render", _sfc_render$1c]]);
BcCollapsible.install = (Vue) => {
  Vue.component(BcCollapsible.name, BcCollapsible);
};
const _sfc_main$1d = {
  name: "BcCollapsibleItem",
  mixins: [
    methods
  ],
  data() {
    return {
      multiple: false,
      id: this.uuid(),
      baseCss: this.componentBaseCss("collapsible-item"),
      events: {
        collapse: "bc-collapsible-item:collapse",
        update: "update:expanded",
        expandAll: "bc-collapsible:expand-all",
        collapseAll: "bc-collapsible:collapse-all"
      }
    };
  },
  emits: [
    "update:expanded"
  ],
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    expanded: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    subLabel: {
      type: String
    }
  },
  computed: {
    contentStyle() {
      const maxHeight = this.parent.contentMaxHeight;
      return {
        maxHeight,
        overflow: maxHeight ? "auto" : "hidden"
      };
    },
    parent() {
      return this.$parent.$props;
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        `${baseCss}-${this.expanded ? "expanded" : "collapsed"}`
      ];
    },
    headerCssClasses() {
      return [
        "cursor-pointer",
        "select-none",
        `${this.baseCss}-header`,
        "transition-all",
        `transition-duration-${this.parent.animationSpeed}`,
        `text-${this.parent.headerSize}`
      ];
    },
    contentCssClasses() {
      const baseCss = this.baseCss;
      const expanded = this.expanded;
      return [
        `${baseCss}-container`,
        "transition-all",
        `transition-duration-${this.parent.animationSpeed}`,
        expanded ? ["animate-height"] : ["h-0", "overflow-hidden", "p-0"],
        `${baseCss}-container-${expanded ? "expanded" : "collapsed"}`
      ];
    }
  },
  mounted() {
    this.init();
  },
  created() {
    this.bind();
  },
  unmounted() {
    const emitter = this.$emitter;
    const events = this.events;
    emitter.off(events.collapse, this.onCollapse);
    emitter.off(events.expandAll, this.expand);
    emitter.off(events.collapseAll, this.collapse);
  },
  methods: {
    init() {
      this.multiple = this.parent.multiple;
    },
    onHeaderKeyDown($event) {
      if ($event.key === "Enter" || $event.key === " ") {
        $event.preventDefault();
        this.toggle();
      }
    },
    toggle() {
      const events = this.events;
      this.$emit(events.update, !this.expanded);
      if (!this.multiple) {
        this.$emitter.emit(events.collapse, {
          id: this.id,
          collapsible: this.$parent
        });
      }
    },
    bind() {
      const emitter = this.$emitter;
      const events = this.events;
      emitter.on(events.collapse, this.onCollapse);
      emitter.on(events.expandAll, this.expand);
      emitter.on(events.collapseAll, this.collapse);
    },
    // { id, collapsible }: the other items of that collapsible close; no payload (emitted as null, as before 3.9.1):
    // every item closes
    onCollapse(payload) {
      if (!payload) {
        this.collapse();
        return;
      }
      const { id, collapsible } = payload;
      if (this.id !== id && collapsible === this.$parent) {
        this.collapse();
      }
    },
    expand() {
      this.$emit(this.events.update, true);
    },
    collapse() {
      this.$emit(this.events.update, false);
    }
  }
};
function _sfc_render$1b(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createBlock(_component_bc_container, {
    tag: "li",
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, {
        role: "none",
        class: normalizeClass($options.headerCssClasses),
        "y-align": "middle",
        onClick: $options.toggle
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              $props.icon ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                "aria-hidden": "true",
                class: normalizeClass([`${$data.baseCss}-header-icon`, "text-center", "p-2"])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_icon, {
                    name: $props.icon,
                    provider: $options.parent.iconProvider,
                    class: normalizeClass(["align-bottom"])
                  }, null, 8, ["name", "provider"])
                ]),
                _: 1
              }, 8, ["class"])) : createCommentVNode("", true),
              _ctx.$slots["left"] ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                onClick: _cache[0] || (_cache[0] = withModifiers(() => {
                }, ["stop"])),
                class: normalizeClass(["p-2", "text-left"])
              }, {
                default: withCtx(() => [
                  renderSlot(_ctx.$slots, "left")
                ]),
                _: 3
              })) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "button",
                id: `${$data.id}-header`,
                tabindex: $props.disabled || $props.inert ? null : 0,
                "aria-expanded": $props.expanded ? "true" : "false",
                "aria-controls": `${$data.id}-content`,
                "aria-disabled": $props.disabled ? "true" : null,
                class: normalizeClass(["py-2", $props.icon ? null : ["pl-2"], "pr-2", "w-full", `font-${$options.parent.headerFontWeight}`, `${$data.baseCss}-header-button`, "outline-none"]),
                onKeydown: $options.onHeaderKeyDown
              }, {
                default: withCtx(() => [
                  $props.label ? (openBlock(), createBlock(_component_bc_container, {
                    key: 0,
                    textContent: toDisplayString($props.label),
                    class: normalizeClass(["truncate"])
                  }, null, 8, ["textContent"])) : createCommentVNode("", true),
                  $props.subLabel ? (openBlock(), createBlock(_component_bc_container, {
                    key: 1,
                    textContent: toDisplayString($props.subLabel),
                    class: normalizeClass(["truncate", "text-xs", "font-normal", "opacity-75"])
                  }, null, 8, ["textContent"])) : createCommentVNode("", true)
                ]),
                _: 1
              }, 8, ["id", "tabindex", "aria-expanded", "aria-controls", "aria-disabled", "class", "onKeydown"]),
              _ctx.$slots["right"] ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 2,
                role: "none",
                onClick: _cache[1] || (_cache[1] = withModifiers(() => {
                }, ["stop"])),
                class: normalizeClass(["p-2", "text-right"])
              }, {
                default: withCtx(() => [
                  renderSlot(_ctx.$slots, "right")
                ]),
                _: 3
              })) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                "aria-hidden": "true",
                class: normalizeClass([`${$data.baseCss}-header-icon`, "p-2"])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_icon, {
                    name: $options.parent[$props.expanded ? "iconCollapse" : "iconExpand"],
                    provider: $options.parent.iconProvider,
                    class: normalizeClass(["align-bottom"])
                  }, null, 8, ["name", "provider"])
                ]),
                _: 1
              }, 8, ["class"])
            ]),
            _: 3
          })
        ]),
        _: 3
      }, 8, ["class", "onClick"]),
      createVNode(_component_bc_container, {
        role: "region",
        id: `${$data.id}-content`,
        "aria-labelledby": `${$data.id}-header`,
        inert: !$props.expanded,
        class: normalizeClass($options.contentCssClasses),
        style: normalizeStyle($options.contentStyle)
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_container, {
            class: normalizeClass([$options.parent.contentPadding, `text-${$options.parent.contentSize}`])
          }, {
            default: withCtx(() => [
              _ctx.$slots["top"] ? (openBlock(), createBlock(_component_bc_container, { key: 0 }, {
                default: withCtx(() => [
                  renderSlot(_ctx.$slots, "top")
                ]),
                _: 3
              })) : createCommentVNode("", true),
              renderSlot(_ctx.$slots, "default"),
              _ctx.$slots["bottom"] ? (openBlock(), createBlock(_component_bc_container, { key: 1 }, {
                default: withCtx(() => [
                  renderSlot(_ctx.$slots, "bottom")
                ]),
                _: 3
              })) : createCommentVNode("", true)
            ]),
            _: 3
          }, 8, ["class"])
        ]),
        _: 3
      }, 8, ["id", "aria-labelledby", "inert", "class", "style"])
    ]),
    _: 3
  }, 8, ["class", "inert"]);
}
const BcCollapsibleItem = /* @__PURE__ */ _export_sfc(_sfc_main$1d, [["render", _sfc_render$1b]]);
BcCollapsibleItem.install = (Vue) => {
  Vue.component(BcCollapsibleItem.name, BcCollapsibleItem);
};
const FORMATS = ["hex", "rgb", "hsl", "lab", "lch", "oklch", "named"];
const WIDE_GAMUT_FORMATS = ["lab", "lch", "oklch"];
const NAMED_COLORS = {
  aliceblue: "#f0f8ff",
  antiquewhite: "#faebd7",
  aqua: "#00ffff",
  aquamarine: "#7fffd4",
  azure: "#f0ffff",
  beige: "#f5f5dc",
  bisque: "#ffe4c4",
  black: "#000000",
  blanchedalmond: "#ffebcd",
  blue: "#0000ff",
  blueviolet: "#8a2be2",
  brown: "#a52a2a",
  burlywood: "#deb887",
  cadetblue: "#5f9ea0",
  chartreuse: "#7fff00",
  chocolate: "#d2691e",
  coral: "#ff7f50",
  cornflowerblue: "#6495ed",
  cornsilk: "#fff8dc",
  crimson: "#dc143c",
  cyan: "#00ffff",
  darkblue: "#00008b",
  darkcyan: "#008b8b",
  darkgoldenrod: "#b8860b",
  darkgray: "#a9a9a9",
  darkgreen: "#006400",
  darkgrey: "#a9a9a9",
  darkkhaki: "#bdb76b",
  darkmagenta: "#8b008b",
  darkolivegreen: "#556b2f",
  darkorange: "#ff8c00",
  darkorchid: "#9932cc",
  darkred: "#8b0000",
  darksalmon: "#e9967a",
  darkseagreen: "#8fbc8f",
  darkslateblue: "#483d8b",
  darkslategray: "#2f4f4f",
  darkslategrey: "#2f4f4f",
  darkturquoise: "#00ced1",
  darkviolet: "#9400d3",
  deeppink: "#ff1493",
  deepskyblue: "#00bfff",
  dimgray: "#696969",
  dimgrey: "#696969",
  dodgerblue: "#1e90ff",
  firebrick: "#b22222",
  floralwhite: "#fffaf0",
  forestgreen: "#228b22",
  fuchsia: "#ff00ff",
  gainsboro: "#dcdcdc",
  ghostwhite: "#f8f8ff",
  gold: "#ffd700",
  goldenrod: "#daa520",
  gray: "#808080",
  green: "#008000",
  greenyellow: "#adff2f",
  grey: "#808080",
  honeydew: "#f0fff0",
  hotpink: "#ff69b4",
  indianred: "#cd5c5c",
  indigo: "#4b0082",
  ivory: "#fffff0",
  khaki: "#f0e68c",
  lavender: "#e6e6fa",
  lavenderblush: "#fff0f5",
  lawngreen: "#7cfc00",
  lemonchiffon: "#fffacd",
  lightblue: "#add8e6",
  lightcoral: "#f08080",
  lightcyan: "#e0ffff",
  lightgoldenrodyellow: "#fafad2",
  lightgray: "#d3d3d3",
  lightgreen: "#90ee90",
  lightgrey: "#d3d3d3",
  lightpink: "#ffb6c1",
  lightsalmon: "#ffa07a",
  lightseagreen: "#20b2aa",
  lightskyblue: "#87cefa",
  lightslategray: "#778899",
  lightslategrey: "#778899",
  lightsteelblue: "#b0c4de",
  lightyellow: "#ffffe0",
  lime: "#00ff00",
  limegreen: "#32cd32",
  linen: "#faf0e6",
  magenta: "#ff00ff",
  maroon: "#800000",
  mediumaquamarine: "#66cdaa",
  mediumblue: "#0000cd",
  mediumorchid: "#ba55d3",
  mediumpurple: "#9370db",
  mediumseagreen: "#3cb371",
  mediumslateblue: "#7b68ee",
  mediumspringgreen: "#00fa9a",
  mediumturquoise: "#48d1cc",
  mediumvioletred: "#c71585",
  midnightblue: "#191970",
  mintcream: "#f5fffa",
  mistyrose: "#ffe4e1",
  moccasin: "#ffe4b5",
  navajowhite: "#ffdead",
  navy: "#000080",
  oldlace: "#fdf5e6",
  olive: "#808000",
  olivedrab: "#6b8e23",
  orange: "#ffa500",
  orangered: "#ff4500",
  orchid: "#da70d6",
  palegoldenrod: "#eee8aa",
  palegreen: "#98fb98",
  paleturquoise: "#afeeee",
  palevioletred: "#db7093",
  papayawhip: "#ffefd5",
  peachpuff: "#ffdab9",
  peru: "#cd853f",
  pink: "#ffc0cb",
  plum: "#dda0dd",
  powderblue: "#b0e0e6",
  purple: "#800080",
  rebeccapurple: "#663399",
  red: "#ff0000",
  rosybrown: "#bc8f8f",
  royalblue: "#4169e1",
  saddlebrown: "#8b4513",
  salmon: "#fa8072",
  sandybrown: "#f4a460",
  seagreen: "#2e8b57",
  seashell: "#fff5ee",
  sienna: "#a0522d",
  silver: "#c0c0c0",
  skyblue: "#87ceeb",
  slateblue: "#6a5acd",
  slategray: "#708090",
  slategrey: "#708090",
  snow: "#fffafa",
  springgreen: "#00ff7f",
  steelblue: "#4682b4",
  tan: "#d2b48c",
  teal: "#008080",
  thistle: "#d8bfd8",
  tomato: "#ff6347",
  turquoise: "#40e0d0",
  violet: "#ee82ee",
  wheat: "#f5deb3",
  white: "#ffffff",
  whitesmoke: "#f5f5f5",
  yellow: "#ffff00",
  yellowgreen: "#9acd32"
};
const CHANNELS = {
  rgb: [
    { key: "r", label: "red", min: 0, max: 255 },
    { key: "g", label: "green", min: 0, max: 255 },
    { key: "b", label: "blue", min: 0, max: 255 }
  ],
  hsl: [
    { key: "h", label: "hue", min: 0, max: 360 },
    { key: "s", label: "saturation", min: 0, max: 100 },
    { key: "l", label: "lightness", min: 0, max: 100 }
  ],
  lab: [
    { key: "l", label: "lightness", min: 0, max: 100 },
    { key: "a", label: "greenRed", min: -125, max: 125 },
    { key: "b", label: "blueYellow", min: -125, max: 125 }
  ],
  lch: [
    { key: "l", label: "lightness", min: 0, max: 100 },
    { key: "c", label: "chroma", min: 0, max: 150 },
    { key: "h", label: "hue", min: 0, max: 360 }
  ],
  // oklch lightness is kept as a percentage; chroma is small, so its slider steps in thousandths
  oklch: [
    { key: "l", label: "lightness", min: 0, max: 100 },
    { key: "c", label: "chroma", min: 0, max: 0.4, step: 1e-3, decimals: 3 },
    { key: "h", label: "hue", min: 0, max: 360 }
  ]
};
const GREY_CHROMA = {
  lch: 0.02,
  oklch: 5e-5
};
const GAMUT_TOLERANCE = 5e-4;
const GREY_DELTA = 1e-4;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round$1 = (value, decimals2 = 0) => {
  const factor = Math.pow(10, decimals2);
  return Math.round(value * factor) / factor + 0;
};
const toNumber = (text, percentScale) => {
  if (text === "none") {
    return 0;
  }
  if (/%$/.test(text)) {
    const value = parseFloat(text);
    return isNaN(value) ? NaN : value * percentScale / 100;
  }
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(text) ? parseFloat(text) : NaN;
};
const toHue = (text) => {
  const match = /^([+-]?(?:\d+\.?\d*|\.\d+))(deg|turn|rad|grad)?$/.exec(text);
  if (text === "none") {
    return 0;
  }
  if (!match) {
    return NaN;
  }
  const value = parseFloat(match[1]);
  const factors = { deg: 1, turn: 360, rad: 180 / Math.PI, grad: 0.9 };
  const hue = value * factors[match[2] || "deg"];
  return (hue % 360 + 360) % 360;
};
const toAlpha = (text) => text === void 0 ? 1 : clamp(toNumber(text, 1), 0, 1);
const makeColor = (r, g, b, a) => ({
  r: clamp(r, 0, 255),
  g: clamp(g, 0, 255),
  b: clamp(b, 0, 255),
  a: clamp(a, 0, 1)
});
const hexToColor = (hex) => {
  let digits = hex.replace("#", "");
  if (digits.length < 6) {
    digits = digits.split("").map((digit) => digit + digit).join("");
  }
  const channel = (index) => parseInt(digits.slice(index * 2, index * 2 + 2), 16);
  return makeColor(channel(0), channel(1), channel(2), digits.length === 8 ? channel(3) / 255 : 1);
};
const hslToColor = ({ h: h2, s, l }, a = 1) => {
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const k = (n) => (n + h2 / 30) % 12;
  const f = (n) => lightness - saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return makeColor(f(0) * 255, f(8) * 255, f(4) * 255, a);
};
const colorToHsl = ({ r, g, b }, previousHue = 0) => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const l = (max + min) / 2;
  const delta = max - min;
  if (delta < GREY_DELTA || l > 1 - GREY_DELTA || l < GREY_DELTA) {
    return { h: previousHue, s: 0, l: l * 100 };
  }
  const s = delta / (1 - Math.abs(2 * l - 1));
  let h2 = max === red ? (green - blue) / delta % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
  h2 = (h2 * 60 + 360) % 360;
  return { h: h2, s: s * 100, l: l * 100 };
};
const hsvToColor = ({ h: h2, s, v }, a = 1) => {
  const f = (n) => {
    const k = (n + h2 / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return makeColor(f(5) * 255, f(3) * 255, f(1) * 255, a);
};
const colorToHsv = ({ r, g, b }, previousHue = 0) => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let h2 = previousHue;
  if (delta >= GREY_DELTA) {
    h2 = max === red ? (green - blue) / delta % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
    h2 = (h2 * 60 + 360) % 360;
  }
  return { h: h2, s: max < GREY_DELTA || delta < GREY_DELTA ? 0 : delta / max, v: max };
};
const multiply = (matrix, vector) => matrix.map((row) => row[0] * vector[0] + row[1] * vector[1] + row[2] * vector[2]);
const SRGB_TO_XYZ = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496607]
];
const XYZ_TO_SRGB = [
  [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
  [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
  [0.05563007969699366, -0.20397695888897652, 1.0569715142428786]
];
const D65_TO_D50 = [
  [1.0479298208405488, 0.022946793341019088, -0.05019222954313557],
  [0.029627815688159344, 0.990434484573249, -0.01707382502938514],
  [-0.009243058152591178, 0.015055144896577895, 0.7518742899580008]
];
const D50_TO_D65 = [
  [0.9554734527042182, -0.023098536874261423, 0.0632593086610217],
  [-0.028369706963208136, 1.0099954580058226, 0.021041398966943008],
  [0.012314001688319899, -0.020507696433477912, 1.3303659366080753]
];
const D50_WHITE = [0.3457 / 0.3585, 1, (1 - 0.3457 - 0.3585) / 0.3585];
const EPSILON = 216 / 24389;
const KAPPA = 24389 / 27;
const toLinear = (channel) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const fromLinear = (channel) => {
  const c = channel <= 31308e-7 ? channel * 12.92 : 1.055 * Math.pow(channel, 1 / 2.4) - 0.055;
  return c * 255;
};
const colorToLab = ({ r, g, b }) => {
  const xyz = multiply(D65_TO_D50, multiply(SRGB_TO_XYZ, [toLinear(r), toLinear(g), toLinear(b)]));
  const [fx, fy, fz] = xyz.map((value, index) => {
    const t = value / D50_WHITE[index];
    return t > EPSILON ? Math.cbrt(t) : (KAPPA * t + 16) / 116;
  });
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
};
const labToLinear = ({ l, a, b }) => {
  const fy = (l + 16) / 116;
  const fx = a / 500 + fy;
  const fz = fy - b / 200;
  const x = Math.pow(fx, 3) > EPSILON ? Math.pow(fx, 3) : (116 * fx - 16) / KAPPA;
  const y = l > KAPPA * EPSILON ? Math.pow(fy, 3) : l / KAPPA;
  const z = Math.pow(fz, 3) > EPSILON ? Math.pow(fz, 3) : (116 * fz - 16) / KAPPA;
  return multiply(XYZ_TO_SRGB, multiply(D50_TO_D65, [x * D50_WHITE[0], y * D50_WHITE[1], z * D50_WHITE[2]]));
};
const LINEAR_TO_LMS = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005]
];
const LMS_TO_OKLAB = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766]
];
const OKLAB_TO_LMS = [
  [1, 0.3963377774, 0.2158037573],
  [1, -0.1055613458, -0.0638541728],
  [1, -0.0894841775, -1.291485548]
];
const LMS_TO_LINEAR = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.707614701]
];
const colorToOklab = ({ r, g, b }) => {
  const lms = multiply(LINEAR_TO_LMS, [toLinear(r), toLinear(g), toLinear(b)]).map(Math.cbrt);
  const [l, a, bValue] = multiply(LMS_TO_OKLAB, lms);
  return { l, a, b: bValue };
};
const oklabToLinear = ({ l, a, b }) => {
  const lms = multiply(OKLAB_TO_LMS, [l, a, b]).map((value) => value * value * value);
  return multiply(LMS_TO_LINEAR, lms);
};
const toPolar = (a, b, greyChroma, previousHue) => {
  const c = Math.sqrt(a * a + b * b);
  if (c < greyChroma) {
    return { c: 0, h: previousHue };
  }
  return { c, h: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
};
const fromPolar = (c, h2) => {
  const angle = h2 * Math.PI / 180;
  return { a: c * Math.cos(angle), b: c * Math.sin(angle) };
};
const colorToLch = (color, previousHue = 0) => {
  const { l, a, b } = colorToLab(color);
  return { l, ...toPolar(a, b, GREY_CHROMA.lch, previousHue) };
};
const colorToOklch = (color, previousHue = 0) => {
  const { l, a, b } = colorToOklab(color);
  return { l: l * 100, ...toPolar(a, b, GREY_CHROMA.oklch, previousHue) };
};
const channelsToLinear = (channels, format) => {
  if (format === "lab") {
    return labToLinear(channels);
  }
  if (format === "lch") {
    return labToLinear({ l: channels.l, ...fromPolar(Math.max(0, channels.c), channels.h) });
  }
  if (format === "oklch") {
    return oklabToLinear({ l: channels.l / 100, ...fromPolar(Math.max(0, channels.c), channels.h) });
  }
  return null;
};
const linearToColor = (linear, alpha) => {
  const [red, green, blue] = linear.map((channel) => fromLinear(clamp(channel, 0, 1)));
  return makeColor(red, green, blue, alpha);
};
const labToColor = (channels, alpha = 1) => linearToColor(labToLinear(channels), alpha);
const isInGamut = (channels, format) => {
  const linear = channelsToLinear(channels, format);
  return !linear || linear.every((channel) => channel >= -GAMUT_TOLERANCE && channel <= 1 + GAMUT_TOLERANCE);
};
const namedColorList = () => {
  const seen = {};
  const list = [];
  Object.keys(NAMED_COLORS).forEach((name) => {
    const hex = NAMED_COLORS[name];
    if (!seen[hex]) {
      seen[hex] = true;
      const color = hexToColor(hex);
      list.push({ name, hex, hsl: colorToHsl(color) });
    }
  });
  const isGrey = (item) => item.hsl.s < 8;
  return list.sort((first, second) => {
    if (isGrey(first) !== isGrey(second)) {
      return isGrey(first) ? 1 : -1;
    }
    if (isGrey(first)) {
      return second.hsl.l - first.hsl.l;
    }
    return first.hsl.h - second.hsl.h || second.hsl.l - first.hsl.l;
  }).map((item) => ({ name: item.name, hex: item.hex }));
};
let namedLabs = null;
const nearestNamedColor = (color, preferred) => {
  const hex = colorToHex(color, false);
  if (preferred && NAMED_COLORS[preferred] === hex) {
    return preferred;
  }
  if (!namedLabs) {
    namedLabs = Object.keys(NAMED_COLORS).map((name) => ({ name, lab: colorToLab(hexToColor(NAMED_COLORS[name])) }));
  }
  const lab = colorToLab(color);
  let nearest = null;
  let distance = Infinity;
  namedLabs.forEach(({ name, lab: other }) => {
    const current = Math.pow(lab.l - other.l, 2) + Math.pow(lab.a - other.a, 2) + Math.pow(lab.b - other.b, 2);
    if (current < distance) {
      distance = current;
      nearest = name;
    }
  });
  return nearest;
};
const parseColor = (input) => {
  if (typeof input !== "string") {
    return null;
  }
  const text = input.trim();
  const lower = text.toLowerCase();
  if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(lower)) {
    const color = hexToColor(lower);
    return { format: "hex", color, channels: { r: color.r, g: color.g, b: color.b }, style: { upper: /[A-F]/.test(text) } };
  }
  if (lower === "transparent") {
    return { format: "named", color: makeColor(0, 0, 0, 0), channels: {}, style: { name: "transparent" } };
  }
  if (NAMED_COLORS[lower]) {
    return { format: "named", color: hexToColor(NAMED_COLORS[lower]), channels: {}, style: { name: lower } };
  }
  const match = /^(rgba?|hsla?|lab|lch|oklch)\(\s*(.*?)\s*\)$/.exec(lower);
  if (!match) {
    return null;
  }
  const name = match[1];
  const legacy = match[2].includes(",");
  let parts;
  let alpha;
  if (legacy) {
    parts = match[2].split(/\s*,\s*/);
    alpha = parts.length === 4 ? parts.pop() : void 0;
    if (WIDE_GAMUT_FORMATS.includes(name) || parts.length !== 3) {
      return null;
    }
  } else {
    const [main, alphaPart, extra] = match[2].split(/\s*\/\s*/);
    if (extra !== void 0 || alphaPart !== void 0 && !alphaPart) {
      return null;
    }
    parts = main.split(/\s+/);
    alpha = alphaPart;
    if (parts.length !== 3) {
      return null;
    }
  }
  const a = toAlpha(alpha);
  let result = null;
  if (name.startsWith("rgb")) {
    const [r, g, b] = parts.map((part) => toNumber(part, 255));
    if (![r, g, b].some(isNaN)) {
      const color = makeColor(r, g, b, a);
      result = { format: "rgb", color, channels: { r: color.r, g: color.g, b: color.b } };
    }
  } else if (name.startsWith("hsl")) {
    const h2 = toHue(parts[0]);
    const s = toNumber(parts[1], 100);
    const l = toNumber(parts[2], 100);
    if (![h2, s, l].some(isNaN)) {
      const channels = { h: h2, s: clamp(s, 0, 100), l: clamp(l, 0, 100) };
      result = { format: "hsl", color: hslToColor(channels, a), channels };
    }
  } else if (name === "lab") {
    const l = toNumber(parts[0], 100);
    const labA = toNumber(parts[1], 125);
    const labB = toNumber(parts[2], 125);
    if (![l, labA, labB].some(isNaN)) {
      const channels = { l: clamp(l, 0, 100), a: labA, b: labB };
      result = { format: "lab", color: labToColor(channels, a), channels };
    }
  } else {
    const oklch = name === "oklch";
    const lightness = toNumber(parts[0], 100);
    const l = oklch && !/%$/.test(parts[0]) ? lightness * 100 : lightness;
    const c = toNumber(parts[1], oklch ? 0.4 : 150);
    const h2 = toHue(parts[2]);
    if (![l, c, h2].some(isNaN)) {
      const channels = { l: clamp(l, 0, 100), c: Math.max(0, c), h: h2 };
      result = { format: name, color: channelsToColor(channels, name, a), channels };
    }
  }
  if (result) {
    result.style = { legacy };
  }
  return result;
};
const hexPair = (value) => Math.round(value).toString(16).padStart(2, "0");
const colorToHex = (color, withAlpha = true) => {
  const alpha = withAlpha && round$1(color.a, 2) < 1 ? hexPair(color.a * 255) : "";
  return `#${hexPair(color.r)}${hexPair(color.g)}${hexPair(color.b)}${alpha}`;
};
const colorToChannels = (color, format, previousHue = 0) => {
  if (format === "hsl") {
    return colorToHsl(color, previousHue);
  }
  if (format === "lab") {
    return colorToLab(color);
  }
  if (format === "lch") {
    return colorToLch(color, previousHue);
  }
  if (format === "oklch") {
    return colorToOklch(color, previousHue);
  }
  if (format === "named") {
    return {};
  }
  return { r: color.r, g: color.g, b: color.b };
};
const channelsToColor = (channels, format, alpha = 1) => {
  if (format === "hsl") {
    return hslToColor(channels, alpha);
  }
  const linear = channelsToLinear(channels, format);
  if (linear) {
    return linearToColor(linear, alpha);
  }
  return makeColor(channels.r, channels.g, channels.b, alpha);
};
const formatColor = (color, format, style = {}, channels) => {
  const a = round$1(color.a, 2);
  const values = channels || colorToChannels(color, format);
  if (format === "named") {
    if (a === 0 && style.name === "transparent") {
      return "transparent";
    }
    return nearestNamedColor(color, style.name);
  }
  if (format === "hex") {
    const hex = colorToHex({ ...color, ...channels ? { r: values.r, g: values.g, b: values.b } : {} });
    return style.upper ? hex.toUpperCase() : hex;
  }
  let parts;
  if (format === "rgb") {
    parts = [round$1(values.r), round$1(values.g), round$1(values.b)];
  } else if (format === "hsl") {
    parts = [round$1(values.h), `${round$1(values.s)}%`, `${round$1(values.l)}%`];
  } else if (format === "lab") {
    parts = [round$1(values.l, 2), round$1(values.a, 2), round$1(values.b, 2)];
  } else if (format === "lch") {
    parts = [round$1(values.l, 2), round$1(values.c, 2), round$1(values.h, 2)];
  } else {
    parts = [`${round$1(values.l, 2)}%`, round$1(values.c, 4), round$1(values.h, 2)];
  }
  if (style.legacy && !WIDE_GAMUT_FORMATS.includes(format)) {
    return a < 1 ? `${format}a(${parts.join(", ")}, ${a})` : `${format}(${parts.join(", ")})`;
  }
  return a < 1 ? `${format}(${parts.join(" ")} / ${a})` : `${format}(${parts.join(" ")})`;
};
const DIALOG_BELOW$1 = 576;
const DEFAULT_LABELS$l = {
  alpha: "Alpha",
  area: "Saturation and brightness",
  blue: "Blue",
  blueYellow: "Blue-yellow",
  chroma: "Chroma",
  dialog: "Color picker",
  eyeDropper: "Pick a color from the screen",
  format: "Color format",
  green: "Green",
  greenRed: "Green-red",
  hue: "Hue",
  lightness: "Lightness",
  named: "Named colors",
  open: "Choose a color",
  red: "Red",
  saturation: "Saturation",
  swatches: "Swatches",
  text: "Color value"
};
const FORMAT_LABELS = {
  hex: "HEX",
  rgb: "RGB",
  hsl: "HSL",
  lab: "LAB",
  lch: "LCH",
  oklch: "OKLCH",
  named: "Named"
};
const OUT_OF_GAMUT_PATTERN = "repeating-linear-gradient(135deg, rgba(0, 0, 0, .45) 0 2px, rgba(255, 255, 255, .45) 2px 4px)";
const NAMED_COLUMNS = 10;
const FALLBACK_COLOR = { r: 0, g: 0, b: 0, a: 1 };
let namedColorGrid = null;
const getNamedColorGrid = () => {
  if (!namedColorGrid) {
    namedColorGrid = Object.freeze([...namedColorList(), { name: "transparent", hex: "transparent" }]);
  }
  return namedColorGrid;
};
const CHECKERBOARD = "repeating-conic-gradient(#c8c8c8 0% 25%, #ffffff 0% 50%) 50% / 8px 8px";
const _sfc_main$1c = {
  name: "BcColorPicker",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-color-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss("color-picker"),
      isVisible: false,
      // the color being edited: format and style come from the v-model (or the dropdown)
      currentFormat: this.defaultFormat,
      currentStyle: {},
      currentColor: { ...FALLBACK_COLOR },
      // hsv for the area and hue slider, kept separately so greys keep their hue
      hsv: { h: 0, s: 0, v: 0 },
      // the slider values of the current format, used as they are when formatting (no rounding drift)
      currentChannels: {},
      lastEmitted: null,
      openedValue: null,
      inputText: "",
      textError: false,
      textEditing: false,
      dragging: false,
      namedFocusIndex: 0,
      eyeDropperSupported: false,
      focusRequest: 0
    };
  },
  emits: [
    "update:value",
    "change"
  ],
  watch: {
    value: {
      immediate: true,
      handler(value) {
        if (value === this.lastEmitted && value !== null) {
          return;
        }
        this.readValue(value);
      }
    },
    alpha() {
      this.readValue(this.value);
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? null : "align-middle",
        this.disabled && !this.inert ? "disabled" : null,
        "select-none",
        "align-left"
      ];
    },
    triggerCssClasses() {
      return [
        `${this.baseCss}-trigger`,
        "w-full",
        "whitespace-nowrap",
        "truncate",
        "align-left",
        this.disabled ? null : "cursor-pointer"
      ];
    },
    iconCssClasses() {
      return [
        this.makeUiColorVariant(this.iconColor, "solid"),
        "background-unset"
      ];
    },
    colorPreviewStyle() {
      return {
        minHeight: this.size,
        "--bc-color-picker-color": this.cssValue
      };
    },
    labelCssClasses() {
      return [
        "align-middle",
        "align-left",
        this.labelPadding,
        this.makeFontSize(this.labelFontSize),
        this.makeFontWeight(this.labelFontWeight)
      ];
    },
    colorPreviewCssClasses() {
      return [
        `${this.baseCss}-preview`,
        "align-middle",
        "align-center",
        "transition-all",
        "transition-duration-200",
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation)
      ];
    },
    colorPreviewInnerWrapperCssClasses() {
      return [
        this.makeFontSize(this.iconSize),
        "h-full",
        "justify-content-center",
        "align-items-center"
      ];
    },
    // the accent (focus rings, the selected named color) follows the color prop in both themes
    accentStyle() {
      const variable = this.makeUiColorVariant(this.color, "solid");
      return {
        "--bc-color-picker-accent-light": `var(--${variable})`,
        "--bc-color-picker-accent-dark": `var(--${variable}-dark)`
      };
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$l,
        ...this.labels
      };
    },
    currentPopoverProps() {
      return {
        roundness: "md",
        elevation: "lg",
        dialogBelow: DIALOG_BELOW$1,
        ...this.popoverProps
      };
    },
    panelContentStyle() {
      return {
        width: this.panelWidth
      };
    },
    // the v-model as CSS, for the trigger preview (the fallback for values that aren't colors)
    cssValue() {
      return parseColor(this.value) ? this.value : "transparent";
    },
    // the edited color as CSS (any format renders the same)
    cssColor() {
      const color = this.currentColor;
      return `rgb(${color.r} ${color.g} ${color.b} / ${color.a})`;
    },
    showAlpha() {
      return this.alpha && this.currentFormat !== "named";
    },
    formatItems() {
      const formats = this.formats.filter((format) => FORMATS.includes(format));
      if (!formats.includes(this.currentFormat)) {
        formats.push(this.currentFormat);
      }
      return formats.map((format) => ({
        value: format,
        label: FORMAT_LABELS[format]
      }));
    },
    editFormat() {
      return this.currentFormat === "hex" ? "rgb" : this.currentFormat;
    },
    channelDefinitions() {
      return CHANNELS[this.editFormat] || [];
    },
    namedColors() {
      return getNamedColorGrid();
    },
    selectedName() {
      if (this.currentFormat !== "named") {
        return null;
      }
      if (this.currentStyle.name === "transparent" && this.currentColor.a === 0) {
        return "transparent";
      }
      return nearestNamedColor(this.currentColor, this.currentStyle.name);
    },
    areaCssClasses() {
      return [
        `${this.baseCss}-area`,
        "relative",
        "w-full",
        "border-round-md"
      ];
    },
    areaStyle() {
      return {
        height: this.areaHeight,
        backgroundColor: `hsl(${this.hsv.h} 100% 50%)`
      };
    },
    areaThumbStyle() {
      return {
        left: `${this.hsv.s * 100}%`,
        top: `${(1 - this.hsv.v) * 100}%`,
        background: colorToHex({ ...this.currentColor, a: 1 })
      };
    },
    areaValueText() {
      return `${Math.round(this.hsv.s * 100)}%, ${Math.round(this.hsv.v * 100)}%`;
    },
    hueTrack() {
      const stops = [0, 60, 120, 180, 240, 300, 360].map((hue) => `hsl(${hue} 100% 50%)`);
      return `linear-gradient(to right, ${stops.join(", ")})`;
    },
    alphaTrack() {
      const opaque = colorToHex({ ...this.currentColor, a: 1 });
      return `linear-gradient(to right, transparent, ${opaque}), ${CHECKERBOARD}`;
    }
  },
  props: {
    allowFormatChange: {
      type: Boolean,
      default: true
    },
    alpha: {
      type: Boolean,
      default: true
    },
    areaHeight: {
      type: String,
      default: "150px"
    },
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "primary"
    },
    defaultFormat: {
      type: String,
      default: "hex"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "sm"
    },
    eyeDropper: {
      type: Boolean,
      default: true
    },
    eyeDropperIcon: {
      type: String,
      default: "eyedropper"
    },
    formats: {
      type: Array,
      default() {
        return [
          "hex",
          "rgb",
          "hsl",
          "lab",
          "lch",
          "oklch",
          "named"
        ];
      }
    },
    icon: {
      type: String
    },
    iconColor: {
      type: String,
      default: "secondary"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconSize: {
      type: String,
      default: "md"
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: Boolean,
      default: true
    },
    labelFontSize: {
      type: String,
      default: "sm"
    },
    labelFontWeight: {
      type: String,
      default: "normal"
    },
    labelPadding: {
      type: Array,
      default() {
        return [
          "p-2"
        ];
      }
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: true
    },
    panelWidth: {
      type: String,
      default: "280px"
    },
    placement: {
      type: String,
      default: "bottom-start"
    },
    popoverProps: {
      type: Object,
      default() {
        return {};
      }
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "32px"
    },
    swatches: {
      type: Array,
      default() {
        return [];
      }
    },
    value: {
      type: String,
      required: true
    }
  },
  mounted() {
    this.eyeDropperSupported = typeof window !== "undefined" && "EyeDropper" in window;
  },
  updated() {
    this.syncSliderLabels();
  },
  methods: {
    // reads the v-model: its format decides the ui shown on opening
    readValue(value) {
      const parsed = parseColor(value);
      if (!parsed) {
        this.currentFormat = this.defaultFormat;
        this.currentStyle = {};
        this.setColor({ ...FALLBACK_COLOR });
        this.inputText = value || "";
        return;
      }
      this.applyParsed(parsed, false);
      this.inputText = value;
      this.textError = false;
    },
    // keepFormat: swatches, the eye dropper and typed text in a format that isn't offered keep the current format
    applyParsed(parsed, keepFormat) {
      const color = { ...parsed.color };
      if (!this.alpha) {
        color.a = 1;
      }
      if (keepFormat) {
        this.setColor(color);
        return;
      }
      this.currentFormat = parsed.format;
      this.currentStyle = { ...parsed.style };
      this.currentColor = color;
      this.hsv = colorToHsv(color, this.hsv.h);
      this.currentChannels = parsed.format === "named" ? {} : { ...parsed.channels };
      if (parsed.format === "hsl") {
        this.hsv = { ...this.hsv, h: parsed.channels.h };
      }
    },
    setColor(color) {
      this.currentColor = color;
      this.hsv = colorToHsv(color, this.hsv.h);
      this.currentChannels = colorToChannels(color, this.editFormat, this.keptHue());
      if (this.currentFormat === "named") {
        this.currentStyle = { ...this.currentStyle, name: null };
        this.snapToNamedColor();
      }
    },
    currentText() {
      const channels = this.channelDefinitions.length ? this.currentChannels : void 0;
      return formatColor(this.currentColor, this.currentFormat, this.currentStyle, channels);
    },
    emitValue() {
      const text = this.currentText();
      this.lastEmitted = text;
      if (!this.textEditing) {
        this.inputText = text;
        this.textError = false;
      }
      if (text !== this.value) {
        this.$emit("update:value", text);
      }
    },
    // area (saturation and brightness)
    setHsv(hsv) {
      this.hsv = hsv;
      this.currentColor = hsvToColor(hsv, this.currentColor.a);
      this.currentChannels = colorToChannels(this.currentColor, this.editFormat, this.keptHue(hsv.h));
      if (this.currentFormat === "named") {
        this.snapToNamedColor(false);
      }
      this.emitValue();
    },
    // in the named format the color is always a named color, so other formats continue from it
    snapToNamedColor(updateHsv = true) {
      const name = nearestNamedColor(this.currentColor, this.currentStyle.name);
      this.currentStyle = { ...this.currentStyle, name };
      if (name !== "transparent") {
        this.currentColor = { ...hexToColor(NAMED_COLORS[name]), a: 1 };
      }
      if (updateHsv) {
        this.hsv = colorToHsv(this.currentColor, this.hsv.h);
      }
    },
    updateFromPointer($event) {
      const rect = this.$refs.area.$el.getBoundingClientRect();
      const s = Math.min(1, Math.max(0, ($event.clientX - rect.left) / rect.width));
      const v = 1 - Math.min(1, Math.max(0, ($event.clientY - rect.top) / rect.height));
      this.setHsv({ h: this.hsv.h, s, v });
    },
    onAreaPointerDown($event) {
      if ($event.button !== 0) {
        return;
      }
      const area = this.$refs.area.$el;
      area.focus();
      area.setPointerCapture($event.pointerId);
      this.dragging = true;
      this.updateFromPointer($event);
      $event.preventDefault();
    },
    onAreaPointerMove($event) {
      if (this.dragging) {
        this.updateFromPointer($event);
      }
    },
    onAreaPointerUp() {
      this.dragging = false;
    },
    onAreaKeyDown($event) {
      const step = $event.shiftKey ? 0.1 : 0.01;
      const moves = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step]
      };
      const move = moves[$event.key];
      if (!move) {
        return;
      }
      $event.preventDefault();
      const clamp2 = (value) => Math.min(1, Math.max(0, value));
      this.setHsv({ h: this.hsv.h, s: clamp2(this.hsv.s + move[0]), v: clamp2(this.hsv.v + move[1]) });
    },
    setHue(hue) {
      this.setHsv({ ...this.hsv, h: hue });
    },
    setAlpha(alpha) {
      this.currentColor = { ...this.currentColor, a: alpha / 100 };
      this.emitValue();
    },
    setChannel(key, value) {
      const channels = { ...this.currentChannels, [key]: value };
      this.currentChannels = channels;
      this.currentColor = channelsToColor(channels, this.editFormat, this.currentColor.a);
      this.hsv = colorToHsv(this.currentColor, this.editFormat === "hsl" ? channels.h : this.hsv.h);
      this.emitValue();
    },
    // the hue a grey keeps (it has none): lch/oklch keep their own, which differs from the hsv/hsl hue
    keptHue(hsvHue = this.hsv.h) {
      const ownHue = ["lch", "oklch"].includes(this.editFormat) ? this.currentChannels.h : void 0;
      return ownHue === void 0 ? hsvHue : ownHue;
    },
    channelValue(channel) {
      const factor = Math.pow(10, channel.decimals || 0);
      return Math.round(this.currentChannels[channel.key] * factor) / factor;
    },
    // a gradient of the colors along one channel, the others as they are (sampled, lab isn't linear in rgb);
    // in the wide gamut formats the out-of-sRGB ranges are hatched
    channelTrack(channel) {
      const wide = WIDE_GAMUT_FORMATS.includes(this.editFormat);
      const count = wide ? 24 : 6;
      const at = (ratio) => ({ ...this.currentChannels, [channel.key]: channel.min + (channel.max - channel.min) * ratio });
      const stops = Array.from({ length: count + 1 }, (item, index) => colorToHex(channelsToColor(at(index / count), this.editFormat, 1), false));
      const layers = wide ? this.outOfGamutLayers((ratio) => isInGamut(at(ratio), this.editFormat)) : [];
      return [...layers, `linear-gradient(to right, ${stops.join(", ")})`].join(", ");
    },
    // background layers hatching the ranges (0-1) where inGamut is false: sampled, the edges found by bisection
    outOfGamutLayers(inGamut) {
      const samples = 48;
      const edge = (inside, outside) => {
        let low = inside;
        let high = outside;
        Array.from({ length: 12 }).forEach(() => {
          const middle = (low + high) / 2;
          if (inGamut(middle)) {
            low = middle;
          } else {
            high = middle;
          }
        });
        return (low + high) / 2;
      };
      const ranges = [];
      let start = inGamut(0) ? null : 0;
      Array.from({ length: samples }, (item, index) => (index + 1) / samples).forEach((ratio, index) => {
        const previous = index / samples;
        const inside = inGamut(ratio);
        if (start === null && !inside) {
          start = edge(previous, ratio);
        } else if (start !== null && inside) {
          ranges.push([start, edge(ratio, previous)]);
          start = null;
        }
      });
      if (start !== null) {
        ranges.push([start, 1]);
      }
      return ranges.map(([from, to]) => {
        const width = Math.max(0.5, (to - from) * 100);
        const position = width >= 100 ? 0 : from * 100 / (100 - width) * 100;
        return `${OUT_OF_GAMUT_PATTERN} ${position}% 0 / ${width}% 100% no-repeat`;
      });
    },
    setFormat(format) {
      if (!format || format === this.currentFormat) {
        return;
      }
      this.currentFormat = format;
      this.currentStyle = { legacy: this.currentStyle.legacy, upper: this.currentStyle.upper };
      if (format === "named") {
        this.currentColor = { ...this.currentColor, a: 1 };
        this.currentChannels = {};
        this.snapToNamedColor();
        this.scrollToSelectedName();
      } else {
        this.currentChannels = colorToChannels(this.currentColor, this.editFormat, this.keptHue());
      }
      this.emitValue();
    },
    setNamedColor(name, index) {
      this.namedFocusIndex = index;
      this.currentStyle = { ...this.currentStyle, name };
      this.currentColor = name === "transparent" ? { r: 0, g: 0, b: 0, a: 0 } : { ...hexToColor(this.namedColors[index].hex), a: 1 };
      this.hsv = colorToHsv(this.currentColor, this.hsv.h);
      this.emitValue();
    },
    onNamedKeyDown($event) {
      const moves = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -NAMED_COLUMNS,
        ArrowDown: NAMED_COLUMNS,
        Home: -Infinity,
        End: Infinity
      };
      if (moves[$event.key] === void 0) {
        return;
      }
      $event.preventDefault();
      const index = Math.min(this.namedColors.length - 1, Math.max(0, this.namedFocusIndex + moves[$event.key]));
      this.namedFocusIndex = index;
      this.$nextTick(() => {
        const button = this.$refs.named && this.$refs.named.$el.querySelector(`[data-index="${index}"]`);
        if (button) {
          button.focus();
        }
      });
    },
    scrollToSelectedName() {
      this.$nextTick(() => {
        const index = this.namedColors.findIndex((item) => item.name === this.selectedName);
        this.namedFocusIndex = Math.max(0, index);
        const grid = this.$refs.named && this.$refs.named.$el;
        const button = grid && grid.querySelector(`[data-index="${this.namedFocusIndex}"]`);
        if (button) {
          grid.scrollTop = button.offsetTop - grid.clientHeight / 2 + button.offsetHeight / 2;
        }
      });
    },
    setSwatch(swatch) {
      const parsed = parseColor(swatch);
      if (parsed) {
        this.applyParsed(parsed, true);
        this.emitValue();
      }
    },
    pickFromScreen() {
      new window.EyeDropper().open().then((result) => {
        const parsed = parseColor(result.sRGBHex);
        if (parsed) {
          this.applyParsed({ ...parsed, color: { ...parsed.color, a: this.currentColor.a } }, true);
          this.emitValue();
        }
      }).catch(() => {
      });
    },
    // typed text: any supported color, switching to its format when the dropdown offers it
    onTextInput(text) {
      this.textEditing = true;
      this.inputText = text;
      const parsed = parseColor(text);
      this.textError = !parsed;
      if (!parsed) {
        return;
      }
      const offered = this.formatItems.some((item) => item.value === parsed.format);
      const keepFormat = !this.allowFormatChange || !offered;
      this.applyParsed(parsed, keepFormat);
      this.emitValue();
    },
    onTextKeyDown($event) {
      if ($event && $event.key === "Enter") {
        this.commitText();
      }
    },
    // the text shows the value again (invalid text is reverted)
    commitText() {
      this.textEditing = false;
      this.inputText = this.lastEmitted || this.value || "";
      this.textError = false;
    },
    // bc-slider doesn't label its input
    syncSliderLabels() {
      const panel = this.$refs.popover && this.$refs.popover.getPanelElement && this.$refs.popover.getPanelElement();
      if (!panel) {
        return;
      }
      panel.querySelectorAll(`.${this.baseCss}-track[data-label]`).forEach((slider) => {
        const input = slider.querySelector("input");
        if (input) {
          input.setAttribute("aria-label", slider.getAttribute("data-label"));
        }
      });
    },
    setVisible(value) {
      if (value && (this.disabled || this.inert)) {
        return;
      }
      if (value === this.isVisible) {
        return;
      }
      this.isVisible = value;
      if (value) {
        this.openedValue = this.value;
        this.lastEmitted = this.value;
        this.readValue(this.value);
        this.focusArea();
        return;
      }
      this.commitText();
      this.focusRequest++;
      const panel = this.$refs.popover && this.$refs.popover.getPanelElement && this.$refs.popover.getPanelElement();
      if (panel && panel.contains(document.activeElement)) {
        this.$refs.trigger.focus();
      }
      if (this.lastEmitted !== null && this.lastEmitted !== this.openedValue) {
        this.$emit("change", this.lastEmitted);
      }
    },
    // the panel is hidden until positioned: retry until the area can take the focus (newer requests cancel older ones)
    focusArea() {
      const request = ++this.focusRequest;
      let tries = 0;
      const attempt = () => {
        if (request !== this.focusRequest || !this.isVisible) {
          return;
        }
        this.syncSliderLabels();
        const area = this.$refs.area && this.$refs.area.$el;
        if (area) {
          area.focus({ preventScroll: true });
          if (document.activeElement === area) {
            if (this.currentFormat === "named") {
              this.scrollToSelectedName();
            }
            return;
          }
        }
        if (++tries < 30) {
          requestAnimationFrame(attempt);
        }
      };
      this.$nextTick(attempt);
    },
    // public
    open() {
      this.setVisible(true);
    },
    // public
    close() {
      this.setVisible(false);
    },
    // public
    toggle() {
      this.setVisible(!this.isVisible);
    }
  }
};
const _hoisted_1$y = ["disabled", "aria-label", "aria-expanded"];
const _hoisted_2$i = ["title", "aria-label", "aria-pressed", "tabindex", "data-index", "onClick"];
const _hoisted_3$d = ["title", "aria-label", "onClick"];
function _sfc_render$1a(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_slider = resolveComponent("bc-slider");
  const _component_bc_dropdown = resolveComponent("bc-dropdown");
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_popover = resolveComponent("bc-popover");
  const _directive_aspect_ratio = resolveDirective("aspect-ratio");
  return openBlock(), createBlock(_component_bc_container, {
    id: $data.id,
    display: $props.block ? "block" : "inline-block",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.accentStyle),
    inert: $props.inert
  }, {
    default: withCtx(() => [
      createElementVNode("button", {
        ref: "trigger",
        type: "button",
        disabled: $props.disabled,
        "aria-label": `${$options.currentLabels.open}: ${$props.value}`,
        "aria-expanded": $data.isVisible ? "true" : "false",
        "aria-haspopup": "dialog",
        class: normalizeClass($options.triggerCssClasses),
        onClick: _cache[0] || (_cache[0] = (...args) => $options.toggle && $options.toggle(...args))
      }, [
        withDirectives((openBlock(), createBlock(_component_bc_container, {
          display: "inline-block",
          class: normalizeClass($options.colorPreviewCssClasses),
          style: normalizeStyle($options.colorPreviewStyle)
        }, {
          default: withCtx(() => [
            createVNode(_component_bc_container, {
              display: "flex",
              class: normalizeClass($options.colorPreviewInnerWrapperCssClasses)
            }, {
              default: withCtx(() => [
                $props.icon ? (openBlock(), createBlock(_component_bc_icon, {
                  key: 0,
                  name: $props.icon,
                  provider: $props.iconProvider,
                  class: normalizeClass($options.iconCssClasses)
                }, null, 8, ["name", "provider", "class"])) : createCommentVNode("", true)
              ]),
              _: 1
            }, 8, ["class"])
          ]),
          _: 1
        }, 8, ["class", "style"])), [
          [_directive_aspect_ratio, 1 / 1]
        ]),
        $props.label ? (openBlock(), createBlock(_component_bc_container, {
          key: 0,
          display: "inline-block",
          textContent: toDisplayString($props.value),
          class: normalizeClass($options.labelCssClasses)
        }, null, 8, ["textContent", "class"])) : createCommentVNode("", true)
      ], 10, _hoisted_1$y),
      createVNode(_component_bc_popover, mergeProps({ ref: "popover" }, $options.currentPopoverProps, {
        visible: $data.isVisible,
        anchor: `#${$data.id} .${$data.baseCss}-trigger`,
        disabled: $props.disabled || $props.inert,
        placement: $props.placement,
        class: [`${$data.baseCss}-panel`, "p-3"],
        style: $options.accentStyle,
        role: "dialog",
        "aria-label": $options.currentLabels.dialog,
        trigger: "manual",
        "onUpdate:visible": $options.setVisible
      }), {
        default: withCtx(() => [
          createVNode(_component_bc_container, {
            class: normalizeClass([`${$data.baseCss}-panel-content`]),
            style: normalizeStyle($options.panelContentStyle)
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_container, {
                ref: "area",
                role: "slider",
                tabindex: "0",
                "aria-label": $options.currentLabels.area,
                "aria-roledescription": "2D slider",
                "aria-valuenow": Math.round($data.hsv.s * 100),
                "aria-valuemin": "0",
                "aria-valuemax": "100",
                "aria-valuetext": $options.areaValueText,
                class: normalizeClass($options.areaCssClasses),
                style: normalizeStyle($options.areaStyle),
                onPointerdown: $options.onAreaPointerDown,
                onPointermove: $options.onAreaPointerMove,
                onPointerup: $options.onAreaPointerUp,
                onLostpointercapture: $options.onAreaPointerUp,
                onKeydown: $options.onAreaKeyDown
              }, {
                default: withCtx(() => [
                  createElementVNode("span", {
                    class: normalizeClass([`${$data.baseCss}-area-thumb`, "absolute", "pointer-events-none"]),
                    style: normalizeStyle($options.areaThumbStyle)
                  }, null, 6)
                ]),
                _: 1
              }, 8, ["aria-label", "aria-valuenow", "aria-valuetext", "class", "style", "onPointerdown", "onPointermove", "onPointerup", "onLostpointercapture", "onKeydown"]),
              createVNode(_component_bc_container, {
                display: "flex",
                class: normalizeClass(["align-items-center", "gap-2", "mt-3"])
              }, {
                default: withCtx(() => [
                  $props.eyeDropper && $data.eyeDropperSupported ? (openBlock(), createBlock(_component_bc_btn, {
                    key: 0,
                    icon: $props.eyeDropperIcon,
                    "icon-provider": $props.iconProvider,
                    color: $props.color,
                    variant: "ghost",
                    size: "sm",
                    title: $options.currentLabels.eyeDropper,
                    "aria-label": $options.currentLabels.eyeDropper,
                    onClick: $options.pickFromScreen
                  }, null, 8, ["icon", "icon-provider", "color", "title", "aria-label", "onClick"])) : createCommentVNode("", true),
                  createElementVNode("span", {
                    class: normalizeClass([`${$data.baseCss}-current`, "border-round-full"]),
                    style: normalizeStyle({ "--bc-color-picker-color": $options.cssColor }),
                    "aria-hidden": "true"
                  }, null, 6),
                  createVNode(_component_bc_container, {
                    class: normalizeClass(["flex-grow-1", "min-w-0"])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_slider, {
                        value: Math.round($data.hsv.h),
                        min: 0,
                        max: 360,
                        height: 10,
                        color: $props.color,
                        "min-max-labels": false,
                        tooltip: false,
                        "show-selected-range": false,
                        "data-label": $options.currentLabels.hue,
                        class: normalizeClass([`${$data.baseCss}-track`]),
                        style: normalizeStyle({ "--bc-color-picker-track": $options.hueTrack }),
                        "onUpdate:value": $options.setHue
                      }, null, 8, ["value", "color", "data-label", "class", "style", "onUpdate:value"]),
                      $options.showAlpha ? (openBlock(), createBlock(_component_bc_slider, {
                        key: 0,
                        value: Math.round($data.currentColor.a * 100),
                        min: 0,
                        max: 100,
                        height: 10,
                        color: $props.color,
                        "min-max-labels": false,
                        tooltip: false,
                        "show-selected-range": false,
                        "data-label": $options.currentLabels.alpha,
                        class: normalizeClass([`${$data.baseCss}-track`, "mt-1"]),
                        style: normalizeStyle({ "--bc-color-picker-track": $options.alphaTrack }),
                        "onUpdate:value": $options.setAlpha
                      }, null, 8, ["value", "color", "data-label", "class", "style", "onUpdate:value"])) : createCommentVNode("", true)
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              createVNode(_component_bc_container, {
                display: "flex",
                class: normalizeClass(["align-items-center", "gap-2", "mt-3"])
              }, {
                default: withCtx(() => [
                  $props.allowFormatChange ? (openBlock(), createBlock(_component_bc_container, {
                    key: 0,
                    class: normalizeClass([`${$data.baseCss}-format`])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_dropdown, {
                        value: [$data.currentFormat],
                        items: $options.formatItems,
                        "visible-items": $options.formatItems.length,
                        color: $props.color,
                        "aria-label": $options.currentLabels.format,
                        size: "sm",
                        "onUpdate:value": _cache[1] || (_cache[1] = ($event) => $options.setFormat($event[0]))
                      }, null, 8, ["value", "items", "visible-items", "color", "aria-label"])
                    ]),
                    _: 1
                  }, 8, ["class"])) : createCommentVNode("", true),
                  createVNode(_component_bc_container, {
                    class: normalizeClass(["flex-grow-1", "min-w-0"])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_text_field, {
                        ref: "text",
                        value: $data.inputText,
                        error: $data.textError,
                        "aria-label": $options.currentLabels.text,
                        spellcheck: false,
                        autocomplete: "off",
                        size: "sm",
                        "onUpdate:value": $options.onTextInput,
                        onKeydown: $options.onTextKeyDown,
                        onFocusout: $options.commitText
                      }, null, 8, ["value", "error", "aria-label", "onUpdate:value", "onKeydown", "onFocusout"])
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }),
              $options.channelDefinitions.length ? (openBlock(), createBlock(_component_bc_container, {
                key: 0,
                class: normalizeClass(["mt-2"])
              }, {
                default: withCtx(() => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($options.channelDefinitions, (channel) => {
                    return openBlock(), createBlock(_component_bc_slider, {
                      key: `${$data.currentFormat}-${channel.key}`,
                      value: $options.channelValue(channel),
                      min: channel.min,
                      max: channel.max,
                      step: channel.step || 1,
                      height: 8,
                      color: $props.color,
                      label: `${$options.currentLabels[channel.label]} ${$options.channelValue(channel)}`,
                      "labels-uppercase": $props.labelsUppercase,
                      "min-max-labels": false,
                      tooltip: false,
                      "show-selected-range": false,
                      "data-label": $options.currentLabels[channel.label],
                      "font-size": "xs",
                      class: normalizeClass([`${$data.baseCss}-track`]),
                      style: normalizeStyle({ "--bc-color-picker-track": $options.channelTrack(channel) }),
                      "onUpdate:value": ($event) => $options.setChannel(channel.key, $event)
                    }, null, 8, ["value", "min", "max", "step", "color", "label", "labels-uppercase", "data-label", "class", "style", "onUpdate:value"]);
                  }), 128))
                ]),
                _: 1
              })) : createCommentVNode("", true),
              $data.currentFormat === "named" ? (openBlock(), createBlock(_component_bc_container, {
                key: 1,
                ref: "named",
                role: "group",
                "aria-label": $options.currentLabels.named,
                class: normalizeClass([`${$data.baseCss}-named`, "mt-3", "p-1"]),
                onKeydown: $options.onNamedKeyDown
              }, {
                default: withCtx(() => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($options.namedColors, (item, index) => {
                    return openBlock(), createElementBlock("button", {
                      key: item.name,
                      type: "button",
                      title: item.name,
                      "aria-label": item.name,
                      "aria-pressed": item.name === $options.selectedName ? "true" : "false",
                      tabindex: index === $data.namedFocusIndex ? 0 : -1,
                      "data-index": index,
                      class: normalizeClass([`${$data.baseCss}-named-color`, item.name === $options.selectedName ? `${$data.baseCss}-named-color-selected` : null]),
                      style: normalizeStyle({ "--bc-color-picker-color": item.hex }),
                      onClick: ($event) => $options.setNamedColor(item.name, index)
                    }, null, 14, _hoisted_2$i);
                  }), 128))
                ]),
                _: 1
              }, 8, ["aria-label", "class", "onKeydown"])) : createCommentVNode("", true),
              $props.swatches.length ? (openBlock(), createBlock(_component_bc_container, {
                key: 2,
                display: "flex",
                role: "group",
                "aria-label": $options.currentLabels.swatches,
                class: normalizeClass(["flex-wrap", "gap-1", "mt-3"])
              }, {
                default: withCtx(() => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($props.swatches, (swatch) => {
                    return openBlock(), createElementBlock("button", {
                      key: swatch,
                      type: "button",
                      title: swatch,
                      "aria-label": swatch,
                      class: normalizeClass([`${$data.baseCss}-swatch`]),
                      style: normalizeStyle({ "--bc-color-picker-color": swatch }),
                      onClick: ($event) => $options.setSwatch(swatch)
                    }, null, 14, _hoisted_3$d);
                  }), 128))
                ]),
                _: 1
              }, 8, ["aria-label"])) : createCommentVNode("", true)
            ]),
            _: 1
          }, 8, ["class", "style"])
        ]),
        _: 1
      }, 16, ["visible", "anchor", "disabled", "placement", "class", "style", "aria-label", "onUpdate:visible"])
    ]),
    _: 1
  }, 8, ["id", "display", "class", "style", "inert"]);
}
const BcColorPicker = /* @__PURE__ */ _export_sfc(_sfc_main$1c, [["render", _sfc_render$1a]]);
BcColorPicker.install = (Vue) => {
  Vue.component(BcColorPicker.name, BcColorPicker);
};
const DEFAULT_LABELS$k = {
  dialog: "Command palette",
  results: "Results",
  navigate: "to navigate",
  select: "to select",
  close: "to close"
};
const FOCUSABLE$1 = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const _sfc_main$1b = {
  name: "BcCommandPalette",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("command-palette"),
      id: `bc-command-palette-${this.uuid()}`,
      isVisible: this.visible,
      rendered: this.visible,
      currentQuery: this.query,
      activeIndex: -1,
      // the element focused before opening, focused again on closing
      returnFocus: null
    };
  },
  emits: [
    "select",
    "update:query",
    "update:visible"
  ],
  watch: {
    visible(value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false);
      }
    },
    query(value) {
      this.currentQuery = value;
    },
    // new results: the first enabled one is active
    results() {
      this.activeIndex = this.firstEnabledIndex();
      this.$nextTick(() => this.syncInputAttributes());
    },
    activeIndex() {
      this.syncInputAttributes();
      this.$nextTick(() => this.scrollToActive());
    },
    shortcut() {
      this.parsedShortcut = this.shortcut ? parseShortcut(this.shortcut) : null;
    }
  },
  computed: {
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.backdropBlur ? `${baseCss}-backdrop-blur` : null,
        "fixed",
        "top-0",
        "right-0",
        "bottom-0",
        "left-0"
      ];
    },
    componentStyle() {
      return {
        zIndex: this.zIndex
      };
    },
    panelCssClasses() {
      return [
        `${this.baseCss}-panel`,
        "fixed",
        "flex",
        "flex-column",
        "overflow-hidden",
        `text-${this.size}`
      ];
    },
    panelStyle() {
      return {
        top: this.top,
        width: this.width
      };
    },
    resultsCssClasses() {
      return [
        `${this.baseCss}-results`,
        "relative",
        "overflow-auto",
        "p-1"
      ];
    },
    groupLabelCssClasses() {
      return [
        `${this.baseCss}-group-label`,
        "px-2",
        "pt-2",
        "pb-1",
        "text-xs",
        "font-bold",
        "uppercase",
        "opacity-50",
        "select-none"
      ];
    },
    footerCssClasses() {
      return [
        `${this.baseCss}-footer`,
        "flex",
        "flex-row",
        "flex-wrap",
        "align-items-center",
        "px-2",
        "py-1",
        "text-xs",
        "opacity-75",
        "select-none"
      ];
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$k,
        ...this.labels
      };
    },
    hintItems() {
      const labels = this.currentLabels;
      return [{
        keys: ["↑", "↓"],
        label: labels.navigate
      }, {
        keys: ["↵"],
        label: labels.select
      }, {
        keys: ["Esc"],
        label: labels.close
      }];
    },
    // the matching items, best first (all of them, in order, without a query), at most max-results
    matches() {
      const terms = toTerms(this.currentQuery);
      const matches = [];
      this.items.forEach((item, itemIndex) => {
        const match = terms.length ? matchItem(item, terms, this.fuzzySearch) : { score: 0, marks: /* @__PURE__ */ new Set() };
        if (match) {
          matches.push({
            item,
            itemIndex,
            score: match.score,
            segments: toSegments(item.label, match.marks)
          });
        }
      });
      matches.sort((a, b) => b.score - a.score);
      return this.maxResults ? matches.slice(0, this.maxResults) : matches;
    },
    // the matches by group, the groups in the order of their best match
    groups() {
      const groups = [];
      const byKey = {};
      this.matches.forEach((match) => {
        const label = match.item.group || null;
        const key = label || "";
        if (!byKey[key]) {
          byKey[key] = {
            key,
            label,
            index: groups.length,
            results: []
          };
          groups.push(byKey[key]);
        }
        byKey[key].results.push(match);
      });
      let index = 0;
      groups.forEach((group) => {
        group.results = group.results.map((match) => ({
          ...match,
          index: index++
        }));
      });
      return groups;
    },
    // the results in the order shown; activeIndex points into it
    results() {
      return this.groups.reduce((all, group) => all.concat(group.results), []);
    }
  },
  props: {
    backdropBlur: {
      type: Boolean,
      default: true
    },
    closeOnSelect: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: "primary"
    },
    elevation: {
      type: String,
      default: "3xl"
    },
    fuzzySearch: {
      type: Boolean,
      default: false
    },
    hints: {
      type: Boolean,
      default: true
    },
    icon: {
      type: String,
      default: "magnify"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    maxHeight: {
      type: String,
      default: "min(26em, 60vh)"
    },
    maxResults: {
      type: Number
    },
    noResultsText: {
      type: String,
      default: "No results"
    },
    placeholder: {
      type: String,
      default: "Type a command or search…"
    },
    query: {
      type: String,
      default: ""
    },
    roundness: {
      type: String,
      default: "xl"
    },
    shortcut: {
      type: String,
      default: "mod+k"
    },
    size: {
      type: String,
      default: "md"
    },
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: ".bc-app"
    },
    top: {
      type: String,
      default: "12vh"
    },
    variant: {
      type: String,
      default: "soft"
    },
    visible: {
      type: Boolean,
      default: false
    },
    width: {
      type: String,
      default: "640px"
    },
    zIndex: {
      type: Number,
      default: 1200
    }
  },
  created() {
    this.parsedShortcut = this.shortcut ? parseShortcut(this.shortcut) : null;
  },
  mounted() {
    document.addEventListener("keydown", this.onDocumentKeyDown);
    if (this.isVisible) {
      this.onOpened();
    }
  },
  beforeUnmount() {
    document.removeEventListener("keydown", this.onDocumentKeyDown);
  },
  methods: {
    setVisible(value, emit = true) {
      if (value === this.isVisible) {
        return;
      }
      this.isVisible = value;
      if (emit) {
        this.$emit("update:visible", value);
      }
      if (value) {
        this.onOpened();
      } else {
        this.onClosed();
      }
    },
    onOpened() {
      this.returnFocus = document.activeElement;
      this.rendered = true;
      this.activeIndex = this.firstEnabledIndex();
      this.$nextTick(() => {
        this.$nextTick(() => {
          this.focus();
          this.syncInputAttributes();
        });
      });
    },
    // a fresh search next time; the focus goes back where it was
    onClosed() {
      if (this.currentQuery) {
        this.currentQuery = "";
        this.$emit("update:query", "");
      }
      const element = this.returnFocus;
      this.returnFocus = null;
      if (element && typeof element.focus === "function" && document.contains(element)) {
        element.focus({ preventScroll: true });
      }
    },
    getInput() {
      const field = this.$refs.field;
      return field ? field.$refs.input : null;
    },
    // the text field doesn't pass attributes to its input: the combobox attributes are set here
    syncInputAttributes() {
      const input = this.getInput();
      if (!input) {
        return;
      }
      const active = this.activeIndex > -1 ? this.optionId(this.activeIndex) : null;
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-expanded", "true");
      input.setAttribute("aria-controls", `${this.id}-listbox`);
      input.setAttribute("aria-autocomplete", "list");
      if (active) {
        input.setAttribute("aria-activedescendant", active);
      } else {
        input.removeAttribute("aria-activedescendant");
      }
    },
    optionId(index) {
      return `${this.id}-option-${index}`;
    },
    firstEnabledIndex() {
      return this.results.findIndex((result) => !result.item.disabled);
    },
    onInput(value) {
      this.currentQuery = value;
      this.$emit("update:query", value);
    },
    onDocumentKeyDown($event) {
      if (this.parsedShortcut && matchesShortcut($event, this.parsedShortcut)) {
        $event.preventDefault();
        this.toggle();
      }
    },
    // arrows move through the enabled results (around the ends), Enter selects, Escape closes, Tab stays in the panel
    onKeyDown($event) {
      const key = $event.key;
      if (key === "Escape") {
        $event.preventDefault();
        $event.stopPropagation();
        this.close();
        return;
      }
      if (key === "Tab") {
        this.trapFocus($event);
        return;
      }
      if (key === "Enter") {
        if ($event.target !== this.getInput()) {
          return;
        }
        $event.preventDefault();
        const result = this.results[this.activeIndex];
        if (result) {
          this.selectResult(result);
        }
        return;
      }
      if (key === "ArrowDown" || key === "ArrowUp") {
        $event.preventDefault();
        this.moveActive(key === "ArrowDown" ? 1 : -1);
      }
    },
    moveActive(delta) {
      const count = this.results.length;
      if (!count) {
        return;
      }
      let index = this.activeIndex;
      const found = Array.from({ length: count }).some(() => {
        index = (index + delta + count) % count;
        return !this.results[index].item.disabled;
      });
      if (found) {
        this.activeIndex = index;
      }
    },
    trapFocus($event) {
      const panel = this.$refs.panel;
      const elements = panel ? Array.from(panel.$el.querySelectorAll(FOCUSABLE$1)) : [];
      if (elements.length < 2) {
        $event.preventDefault();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if ($event.shiftKey && document.activeElement === first) {
        $event.preventDefault();
        last.focus();
      } else if (!$event.shiftKey && document.activeElement === last) {
        $event.preventDefault();
        first.focus();
      }
    },
    onOptionPointerMove(result) {
      if (!result.item.disabled && result.index !== this.activeIndex) {
        this.activeIndex = result.index;
      }
    },
    selectResult(result) {
      if (!result || result.item.disabled) {
        return;
      }
      this.$emit("select", result.item);
      if (this.closeOnSelect) {
        this.close();
      }
    },
    // keeps the active result in view by scrolling the results only (scrollIntoView() could scroll the page)
    scrollToActive() {
      const container = this.$refs.results;
      const option = container && this.activeIndex > -1 ? container.querySelector(`#${this.optionId(this.activeIndex)}`) : null;
      if (!option) {
        return;
      }
      const top = option.offsetTop;
      const bottom = top + option.offsetHeight;
      if (top < container.scrollTop) {
        container.scrollTop = top;
      } else if (bottom > container.scrollTop + container.clientHeight) {
        container.scrollTop = bottom - container.clientHeight;
      }
    },
    optionCssClasses(result) {
      const active = result.index === this.activeIndex;
      return [
        `${this.baseCss}-option`,
        active ? [`${this.baseCss}-option-active`, this.makeUiColorVariant(this.color, this.variant)] : null,
        result.item.disabled ? "disabled" : "cursor-pointer",
        this.makeBorderRadius("md"),
        "flex",
        "flex-row",
        "align-items-center",
        "px-2",
        "py-1",
        "select-none"
      ];
    },
    // public: 'mod+shift+p' -> ['⌘', '⇧', 'P'] on macOS, ['Ctrl', 'Shift', 'P'] elsewhere (the palette's own shortcut by default)
    shortcutKeys(shortcut = this.shortcut) {
      return shortcutKeys(shortcut);
    },
    // public
    open() {
      this.setVisible(true);
    },
    // public
    close() {
      this.setVisible(false);
    },
    // public
    toggle() {
      this.setVisible(!this.isVisible);
    },
    // public: focuses the search field
    focus() {
      const input = this.getInput();
      if (input) {
        input.focus({ preventScroll: true });
      }
    }
  }
};
const _hoisted_1$x = ["id", "aria-label"];
const _hoisted_2$h = ["aria-labelledby"];
const _hoisted_3$c = ["id", "textContent"];
const _hoisted_4$8 = ["id", "aria-selected", "aria-disabled", "onPointermove", "onClick"];
const _hoisted_5$6 = {
  class: /* @__PURE__ */ normalizeClass(["flex-auto", "truncate"])
};
const _hoisted_6$5 = ["textContent"];
const _hoisted_7$3 = {
  key: 1,
  class: /* @__PURE__ */ normalizeClass(["flex", "flex-row", "ml-2"])
};
const _hoisted_8$3 = ["textContent"];
function _sfc_render$19(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_divider = resolveComponent("bc-divider");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_kbd = resolveComponent("bc-kbd");
  const _component_bc_card = resolveComponent("bc-card");
  const _component_bc_container = resolveComponent("bc-container");
  const _directive_scroll_lock = resolveDirective("scroll-lock");
  return $data.rendered ? (openBlock(), createBlock(Teleport, {
    key: 0,
    to: $props.teleportTo || "body",
    disabled: !$props.teleportTo,
    defer: ""
  }, [
    createVNode(Transition, { name: $data.baseCss }, {
      default: withCtx(() => [
        $data.isVisible ? withDirectives((openBlock(), createBlock(_component_bc_container, {
          key: 0,
          class: normalizeClass($options.componentCssClasses),
          style: normalizeStyle($options.componentStyle),
          onPointerdown: withModifiers($options.close, ["self"])
        }, {
          default: withCtx(() => [
            createVNode(_component_bc_card, {
              ref: "panel",
              id: $data.id,
              role: "dialog",
              "aria-modal": "true",
              "aria-label": $options.currentLabels.dialog,
              elevation: $props.elevation,
              roundness: $props.roundness,
              "border-width": 1,
              class: normalizeClass($options.panelCssClasses),
              style: normalizeStyle($options.panelStyle),
              onKeydown: $options.onKeyDown
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_text_field, {
                  ref: "field",
                  value: $data.currentQuery,
                  placeholder: $props.placeholder,
                  "icon-left": $props.icon,
                  "icon-provider": $props.iconProvider,
                  size: $props.size,
                  "border-width": 0,
                  block: true,
                  autocomplete: "off",
                  class: normalizeClass([`${$data.baseCss}-field`, "p-1"]),
                  "onUpdate:value": $options.onInput
                }, null, 8, ["value", "placeholder", "icon-left", "icon-provider", "size", "class", "onUpdate:value"]),
                createVNode(_component_bc_divider),
                createElementVNode("div", {
                  ref: "results",
                  id: `${$data.id}-listbox`,
                  role: "listbox",
                  "aria-label": $options.currentLabels.results,
                  class: normalizeClass($options.resultsCssClasses),
                  style: normalizeStyle({ maxHeight: $props.maxHeight })
                }, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($options.groups, (group) => {
                    return openBlock(), createElementBlock("div", {
                      key: group.key,
                      role: "group",
                      "aria-labelledby": group.label ? `${$data.id}-group-${group.index}` : null,
                      class: normalizeClass([`${$data.baseCss}-group`])
                    }, [
                      group.label ? (openBlock(), createElementBlock("div", {
                        key: 0,
                        id: `${$data.id}-group-${group.index}`,
                        role: "presentation",
                        class: normalizeClass($options.groupLabelCssClasses),
                        textContent: toDisplayString(group.label)
                      }, null, 10, _hoisted_3$c)) : createCommentVNode("", true),
                      (openBlock(true), createElementBlock(Fragment, null, renderList(group.results, (result) => {
                        return openBlock(), createElementBlock("div", {
                          key: result.itemIndex,
                          id: $options.optionId(result.index),
                          role: "option",
                          "aria-selected": result.index === $data.activeIndex ? "true" : "false",
                          "aria-disabled": result.item.disabled ? "true" : null,
                          class: normalizeClass($options.optionCssClasses(result)),
                          onPointermove: ($event) => $options.onOptionPointerMove(result),
                          onPointerdown: _cache[0] || (_cache[0] = withModifiers(() => {
                          }, ["prevent"])),
                          onClick: ($event) => $options.selectResult(result)
                        }, [
                          renderSlot(_ctx.$slots, "item", {
                            item: result.item,
                            active: result.index === $data.activeIndex,
                            segments: result.segments
                          }, () => [
                            result.item.icon ? (openBlock(), createBlock(_component_bc_icon, {
                              key: 0,
                              name: result.item.icon,
                              provider: $props.iconProvider,
                              class: normalizeClass([`${$data.baseCss}-option-icon`, "mr-2"])
                            }, null, 8, ["name", "provider", "class"])) : createCommentVNode("", true),
                            createElementVNode("div", _hoisted_5$6, [
                              createElementVNode("div", {
                                class: normalizeClass([`${$data.baseCss}-option-label`, "truncate"])
                              }, [
                                (openBlock(true), createElementBlock(Fragment, null, renderList(result.segments, (segment, segmentIndex) => {
                                  return openBlock(), createElementBlock(Fragment, { key: segmentIndex }, [
                                    segment.match ? (openBlock(), createElementBlock("mark", {
                                      key: 0,
                                      class: normalizeClass([`${$data.baseCss}-mark`])
                                    }, toDisplayString(segment.text), 3)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                                      createTextVNode(toDisplayString(segment.text), 1)
                                    ], 64))
                                  ], 64);
                                }), 128))
                              ], 2),
                              result.item.description ? (openBlock(), createElementBlock("div", {
                                key: 0,
                                class: normalizeClass([`${$data.baseCss}-option-description`, "truncate", "opacity-75", "text-sm"]),
                                textContent: toDisplayString(result.item.description)
                              }, null, 10, _hoisted_6$5)) : createCommentVNode("", true)
                            ]),
                            result.item.shortcut ? (openBlock(), createElementBlock("span", _hoisted_7$3, [
                              (openBlock(true), createElementBlock(Fragment, null, renderList($options.shortcutKeys(result.item.shortcut), (key, keyIndex) => {
                                return openBlock(), createBlock(_component_bc_kbd, {
                                  key: keyIndex,
                                  value: key,
                                  color: "secondary",
                                  size: "xs",
                                  padding: ["px-1"],
                                  class: normalizeClass([`${$data.baseCss}-kbd`, keyIndex ? "ml-1" : null])
                                }, null, 8, ["value", "class"]);
                              }), 128))
                            ])) : createCommentVNode("", true)
                          ])
                        ], 42, _hoisted_4$8);
                      }), 128))
                    ], 10, _hoisted_2$h);
                  }), 128)),
                  !$options.results.length ? (openBlock(), createElementBlock("div", {
                    key: 0,
                    class: normalizeClass([`${$data.baseCss}-empty`, "p-3", "text-center", "opacity-75"])
                  }, [
                    renderSlot(_ctx.$slots, "empty", { query: $data.currentQuery }, () => [
                      createTextVNode(toDisplayString($props.noResultsText), 1)
                    ])
                  ], 2)) : createCommentVNode("", true)
                ], 14, _hoisted_1$x),
                _ctx.$slots.footer || $props.hints ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                  createVNode(_component_bc_divider),
                  createElementVNode("div", {
                    class: normalizeClass($options.footerCssClasses)
                  }, [
                    renderSlot(_ctx.$slots, "footer", {
                      close: $options.close,
                      query: $data.currentQuery
                    }, () => [
                      (openBlock(true), createElementBlock(Fragment, null, renderList($options.hintItems, (hint) => {
                        return openBlock(), createElementBlock("span", {
                          key: hint.label,
                          class: normalizeClass(["flex", "flex-row", "align-items-center", "mr-3", "p-2"])
                        }, [
                          (openBlock(true), createElementBlock(Fragment, null, renderList(hint.keys, (key, keyIndex) => {
                            return openBlock(), createBlock(_component_bc_kbd, {
                              key: keyIndex,
                              value: key,
                              color: "secondary",
                              size: "xs",
                              padding: ["px-1"],
                              class: normalizeClass([`${$data.baseCss}-kbd`, "mr-2"])
                            }, null, 8, ["value", "class"]);
                          }), 128)),
                          createElementVNode("span", {
                            textContent: toDisplayString(hint.label)
                          }, null, 8, _hoisted_8$3)
                        ]);
                      }), 128))
                    ])
                  ], 2)
                ], 64)) : createCommentVNode("", true)
              ]),
              _: 3
            }, 8, ["id", "aria-label", "elevation", "roundness", "class", "style", "onKeydown"])
          ]),
          _: 3
        }, 8, ["class", "style", "onPointerdown"])), [
          [_directive_scroll_lock]
        ]) : createCommentVNode("", true)
      ]),
      _: 3
    }, 8, ["name"])
  ], 8, ["to", "disabled"])) : createCommentVNode("", true);
}
const BcCommandPalette = /* @__PURE__ */ _export_sfc(_sfc_main$1b, [["render", _sfc_render$19]]);
BcCommandPalette.install = (Vue) => {
  Vue.component(BcCommandPalette.name, BcCommandPalette);
};
const _sfc_main$1a = {
  name: "BcContainer",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("container")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.display,
        this.truncate ? "truncate" : null
      ];
    }
  },
  props: {
    display: {
      type: String,
      default: "block"
    },
    tag: {
      type: String,
      default: "div"
    },
    truncate: {
      type: Boolean,
      default: false
    }
  }
};
function _sfc_render$18(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createBlock(resolveDynamicComponent($props.tag), {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const ComponentTemplate$3 = /* @__PURE__ */ _export_sfc(_sfc_main$1a, [["render", _sfc_render$18]]);
ComponentTemplate$3.install = (Vue) => {
  Vue.component(ComponentTemplate$3.name, ComponentTemplate$3);
};
const _sfc_main$19 = {
  name: "BcContextMenu",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-context-menu-${this.uuid()}`,
      baseCss: this.componentBaseCss("context-menu"),
      config: null,
      // the viewport point the menu opens at (the pointer)
      point: { x: 0, y: 0 }
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss
      ];
    },
    anchorStyle() {
      return {
        left: `${this.point.x}px`,
        top: `${this.point.y}px`
      };
    }
  },
  props: {
    elevation: {
      type: String,
      default: "xl"
    },
    fontSizeSubTitle: {
      type: String,
      default: "xs"
    },
    fontSizeTitle: {
      type: String,
      default: "sm"
    },
    fontWeightSubTitle: {
      type: String,
      default: "normal"
    },
    fontWeightTitle: {
      type: String,
      default: "normal"
    },
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    roundness: {
      type: String,
      default: "xl"
    },
    zIndex: {
      type: Number,
      default: 2e3
    }
  },
  mounted() {
    this.bind();
  },
  beforeUnmount() {
    this.unbind();
  },
  methods: {
    bind() {
      this.$emitter.on("bc-context-menu:show", this.showContextMenu);
    },
    unbind() {
      this.$emitter.off("bc-context-menu:show", this.showContextMenu);
      this.stopScrollWatch();
    },
    // config.$event: the pointer event to open at; flipping and keeping the menu in the viewport is the popover's job
    showContextMenu(config) {
      const $event = config.$event || {};
      const point = { x: $event.clientX || 0, y: $event.clientY || 0 };
      if (this.config) {
        this.hideContextMenu();
      }
      this.$nextTick(() => {
        this.point = point;
        this.config = config;
        this.startScrollWatch();
      });
    },
    // scrolling closes the menu: its anchor is a fixed point, the menu would drift away from what was clicked
    startScrollWatch() {
      window.addEventListener("scroll", this.onScroll, { capture: true, passive: true });
    },
    stopScrollWatch() {
      window.removeEventListener("scroll", this.onScroll, { capture: true });
    },
    onScroll($event) {
      const panel = this.$refs.popover?.getPanelElement();
      if (panel && $event.target instanceof Node && panel.contains($event.target)) {
        return;
      }
      this.hideContextMenu();
    },
    itemCssClasses(item) {
      return [
        item.disabled || item.inert ? "cursor-default" : "cursor-pointer"
      ];
    },
    onItemClick(item) {
      const data = { item, $event: this.config.$event };
      this.$emitter.emit(item.event.name, data);
      this.hideContextMenu();
    },
    hideContextMenu() {
      this.config = null;
      this.stopScrollWatch();
    }
  }
};
const _hoisted_1$w = ["data-context-menu"];
function _sfc_render$17(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_list_item_icon = resolveComponent("bc-list-item-icon");
  const _component_bc_list_item_content_title = resolveComponent("bc-list-item-content-title");
  const _component_bc_list_item_content_sub_title = resolveComponent("bc-list-item-content-sub-title");
  const _component_bc_list_item_content = resolveComponent("bc-list-item-content");
  const _component_bc_list_item = resolveComponent("bc-list-item");
  const _component_bc_list = resolveComponent("bc-list");
  const _component_bc_popover = resolveComponent("bc-popover");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createElementVNode("span", {
        "data-context-menu": $data.id,
        class: normalizeClass(`${$data.baseCss}-anchor`),
        style: normalizeStyle($options.anchorStyle),
        "aria-hidden": "true"
      }, null, 14, _hoisted_1$w),
      createVNode(_component_bc_popover, {
        ref: "popover",
        trigger: "manual",
        placement: "bottom-start",
        offset: 2,
        visible: Boolean($data.config),
        anchor: `[data-context-menu='${$data.id}']`,
        width: $data.config && $data.config.width ? $data.config.width : "220px",
        elevation: $props.elevation,
        roundness: $props.roundness,
        "z-index": $props.zIndex,
        class: normalizeClass([`${$data.baseCss}-panel`, "select-none"]),
        "onUpdate:visible": _cache[0] || (_cache[0] = ($event) => !$event && $options.hideContextMenu())
      }, {
        default: withCtx(() => [
          $data.config && $data.config.items && $data.config.items.length ? (openBlock(), createBlock(_component_bc_list, {
            key: 0,
            hoverable: "",
            divider: ""
          }, {
            default: withCtx(() => [
              (openBlock(true), createElementBlock(Fragment, null, renderList($data.config.items, (item, index) => {
                return openBlock(), createBlock(_component_bc_list_item, {
                  onClick: ($event) => $options.onItemClick(item),
                  key: index,
                  class: normalizeClass($options.itemCssClasses(item)),
                  disabled: item.disabled,
                  inert: item.inert
                }, {
                  default: withCtx(() => [
                    $data.config.leftIcons ? (openBlock(), createBlock(_component_bc_list_item_icon, { key: 0 }, {
                      default: withCtx(() => [
                        item.iconLeft ? (openBlock(), createBlock(_component_bc_icon, {
                          key: 0,
                          name: item.iconLeft,
                          provider: $props.iconsProvider
                        }, null, 8, ["name", "provider"])) : createCommentVNode("", true)
                      ]),
                      _: 2
                    }, 1024)) : createCommentVNode("", true),
                    createVNode(_component_bc_list_item_content, {
                      class: normalizeClass([!$data.config.leftIcons ? "pl-2" : null, !$data.config.rightIcons ? "pr-2" : null])
                    }, {
                      default: withCtx(() => [
                        item.title ? (openBlock(), createBlock(_component_bc_list_item_content_title, {
                          key: 0,
                          truncate: "",
                          "font-weight": $props.fontWeightTitle,
                          "font-size": $props.fontSizeTitle
                        }, {
                          default: withCtx(() => [
                            createTextVNode(toDisplayString(item.title), 1)
                          ]),
                          _: 2
                        }, 1032, ["font-weight", "font-size"])) : createCommentVNode("", true),
                        item.subTitle ? (openBlock(), createBlock(_component_bc_list_item_content_sub_title, {
                          key: 1,
                          truncate: "",
                          "font-weight": $props.fontWeightSubTitle,
                          "font-size": $props.fontSizeSubTitle
                        }, {
                          default: withCtx(() => [
                            createTextVNode(toDisplayString(item.subTitle), 1)
                          ]),
                          _: 2
                        }, 1032, ["font-weight", "font-size"])) : createCommentVNode("", true)
                      ]),
                      _: 2
                    }, 1032, ["class"]),
                    $data.config.rightIcons ? (openBlock(), createBlock(_component_bc_list_item_icon, { key: 1 }, {
                      default: withCtx(() => [
                        item.iconRight ? (openBlock(), createBlock(_component_bc_icon, {
                          key: 0,
                          name: item.iconRight,
                          provider: $props.iconsProvider
                        }, null, 8, ["name", "provider"])) : createCommentVNode("", true)
                      ]),
                      _: 2
                    }, 1024)) : createCommentVNode("", true)
                  ]),
                  _: 2
                }, 1032, ["onClick", "class", "disabled", "inert"]);
              }), 128))
            ]),
            _: 1
          })) : createCommentVNode("", true)
        ]),
        _: 1
      }, 8, ["visible", "anchor", "width", "elevation", "roundness", "z-index", "class"])
    ]),
    _: 1
  }, 8, ["class"]);
}
const BcContextMenu = /* @__PURE__ */ _export_sfc(_sfc_main$19, [["render", _sfc_render$17]]);
BcContextMenu.install = (Vue) => {
  Vue.component(BcContextMenu.name, BcContextMenu);
};
const MEASURED_LEADING_ROWS = 20;
const REORDER_THRESHOLD = 5;
const REORDER_SCROLL_EDGE = 40;
const REORDER_SCROLL_STEP = 16;
const DEFAULT_ROW_HEIGHT = 32;
const EXPAND_COLUMN_WIDTH = 40;
const DEFAULT_EXPANDED_HEIGHT = 120;
const DEFAULT_FILTER_LABELS = {
  text: "Filter...",
  min: "Min",
  max: "Max",
  all: "All",
  selected: "{count} selected",
  date: "Date range",
  any: "Any",
  yes: "Yes",
  no: "No"
};
const FILTER_TYPES = [
  "text",
  "number",
  "select",
  "date",
  "boolean"
];
const TRUE_TEXTS = ["true", "yes", "1", "on"];
const FALSE_TEXTS = ["false", "no", "0", "off"];
const copyFilters = (filters) => {
  const copy = {};
  Object.keys(filters || {}).forEach((key) => {
    const value = filters[key];
    copy[key] = Array.isArray(value) ? [...value] : value && typeof value === "object" ? { ...value } : value;
  });
  return copy;
};
const NUMBER_PATTERN = /^[^\d\s-]{0,3}\s?-?(\d+|\d{1,3}(,\d{3})+)(\.\d+)?\s?[^\d\s]{0,3}$/;
const _sfc_main$18 = {
  name: "BcDataTable",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-data-table-${this.uuid()}`,
      baseCss: this.componentBaseCss("data-table"),
      sortKey: null,
      sortDirection: "ascending",
      search: "",
      // the visible columns menu: open state and the viewport point it opens at
      columnsMenuVisible: false,
      columnsMenuPoint: { x: 0, y: 0 },
      // own copy of visible-columns: toggling works without v-model, and the parent's array is never mutated
      currentVisibleColumns: [...this.visibleColumns],
      // widths measured in the hidden grid, and the manual ones (v-model:column-widths), keyed by header value
      measuredColumnWidths: {},
      currentColumnWidths: { ...this.columnWidths },
      // the header value of the column being resized by dragging
      resizingColumn: null,
      // own copy of v-model:column-order (header values); headers missing from it follow in their own order
      currentColumnOrder: [...this.columnOrder],
      // column reordering: the dragged column's header value, its drop position among the visible columns, the pointer
      reorderColumn: null,
      dropIndex: null,
      dropIndicatorLeft: null,
      reorderPoint: { x: 0, y: 0 },
      measuredRowHeight: null,
      scrollbarWidth: 0,
      selectColumnWidth: 0,
      currentPage: this.page,
      currentItemsPerPage: this.itemsPerPage,
      // own copy of v-model:filters, keyed by header value; filters of hidden columns are kept, but don't apply
      currentFilters: copyFilters(this.filters),
      // the header value of the select filter whose list is open
      openFilter: null,
      // keys (itemKey values, or the item objects themselves) of the selected rows
      selectedKeys: new Set(this.selected.map((item) => this.rowKey(item))),
      // keys of the expanded rows (like selectedKeys), and the measured heights of their detail panels by row index
      expandedKeys: new Set(this.expanded.map((item) => this.rowKey(item))),
      expandedHeights: {},
      // sticky columns: the left offset (px) of every sticky track, and the rows area's visible width
      stickyLefts: [],
      bodyWidth: 0
    };
  },
  emits: [
    "update:visibleColumns",
    "update:page",
    "update:itemsPerPage",
    "update:selected",
    "update:filters",
    "update:columnWidths",
    "update:columnOrder",
    "update:expanded",
    "row-click",
    "row-dblclick"
  ],
  props: {
    clickableRows: {
      type: Boolean
    },
    color: {
      type: String,
      default: "primary"
    },
    columnOrder: {
      type: Array,
      default() {
        return [];
      }
    },
    columnWidths: {
      type: Object,
      default() {
        return {};
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    expandableRows: {
      type: Boolean,
      default: false
    },
    expanded: {
      type: Array,
      default() {
        return [];
      }
    },
    expandIcon: {
      type: String,
      default: "chevron-right"
    },
    expandOnClick: {
      type: Boolean,
      default: false
    },
    expandRowLabel: {
      type: String,
      default: "Toggle row details"
    },
    filterable: {
      type: Boolean,
      default: false
    },
    filterDatePickerProps: {
      type: Object,
      default() {
        return {};
      }
    },
    filterLabels: {
      type: Object,
      default() {
        return {};
      }
    },
    filters: {
      type: Object,
      default() {
        return {};
      }
    },
    filterSelectIcon: {
      type: String,
      default: "chevron-down"
    },
    headers: {
      type: Array,
      default() {
        return [];
      }
    },
    headersFontSize: {
      type: String,
      default: "sm"
    },
    headersFontWeight: {
      type: String,
      default: "semibold",
      validator: (value) => {
        return [
          "light",
          "normal",
          "medium",
          "semibold",
          "bold"
        ].includes(value);
      }
    },
    headersUppercase: {
      type: Boolean,
      default: true
    },
    height: {
      type: String
    },
    hoverable: {
      type: Boolean,
      default: false
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    itemKey: {
      type: String
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    itemsPerPage: {
      type: Number,
      default: 10,
      validator: (value) => value > 0
    },
    itemsPerPageLabel: {
      type: String,
      default: "Rows per page"
    },
    itemsPerPageOptions: {
      type: Array,
      default() {
        return [10, 25, 50, 100];
      }
    },
    itemsFontSize: {
      type: String,
      default: "sm"
    },
    minColumnWidth: {
      type: Number,
      default: 48
    },
    noMatchingRecordsFoundLabel: {
      type: String,
      default: "No matching records found..."
    },
    padding: {
      type: Array,
      default() {
        return [
          "p-1"
        ];
      }
    },
    page: {
      type: Number,
      default: 0
    },
    pageInfoLabel: {
      type: String,
      default: "{from}-{to} of {total}"
    },
    paginatedRows: {
      type: Boolean,
      default: false
    },
    pagerProps: {
      type: Object,
      default() {
        return {};
      }
    },
    reorderableColumns: {
      type: Boolean,
      default: false
    },
    resizableColumns: {
      type: Boolean,
      default: false
    },
    resizeColumnLabel: {
      type: String,
      default: "Resize column {label}"
    },
    rowHeight: {
      type: Number
    },
    searchable: {
      type: Boolean,
      default: false
    },
    selectableRows: {
      type: Boolean,
      default: false
    },
    selectAllLabel: {
      type: String,
      default: "Select all rows"
    },
    selected: {
      type: Array,
      default() {
        return [];
      }
    },
    searchableIcon: {
      type: String,
      default: "filter"
    },
    searchableLabel: {
      type: String,
      default: "Filter Rows..."
    },
    searchInputAlign: {
      type: String,
      default: "left",
      validator(value) {
        return [
          "left",
          "right"
        ].includes(value);
      }
    },
    searchInputClearable: {
      type: Boolean,
      default: true
    },
    searchInputGridSpan: {
      type: Number,
      default: 4,
      validator(value) {
        return value > 0 && value <= 12;
      }
    },
    singleExpand: {
      type: Boolean,
      default: false
    },
    sortable: {
      type: Boolean,
      default: false
    },
    stickyColumns: {
      type: Number,
      default: 0
    },
    toggleColumns: {
      type: Boolean,
      default: false
    },
    visibleColumns: {
      type: Array,
      default() {
        return [];
      }
    },
    visibleColumnsContextMenuHeight: {
      type: String,
      default: "236px"
    },
    visibleColumnsContextMenuWidth: {
      type: String,
      default: "300px"
    },
    visibleColumnsContextMenuZIndex: {
      type: Number,
      default: 1100
    },
    visibleColumnsLabel: {
      type: String,
      default: "Visible columns"
    },
    unselectableRows: {
      type: Boolean
    },
    variant: {
      type: String,
      default: "solid"
    },
    xAlign: {
      type: String,
      default: "left",
      validator: (value) => {
        return [
          "left",
          "center",
          "right"
        ].includes(value);
      }
    },
    yAlign: {
      type: String,
      default: "center",
      validator: (value) => {
        return [
          "start",
          "center",
          "end"
        ].includes(value);
      }
    },
    zebraRows: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    columnsMenuAnchorStyle() {
      return {
        left: `${this.columnsMenuPoint.x}px`,
        top: `${this.columnsMenuPoint.y}px`
      };
    },
    // the headers in v-model:column-order; the ones it doesn't list follow, in the order of headers
    orderedHeaders() {
      const order = this.currentColumnOrder;
      if (!order.length) {
        return this.headers;
      }
      const rank = new Map(order.map((value, index) => [value, index]));
      return this.headers.map((header, index) => ({ header, rank: rank.has(header.value) ? rank.get(header.value) : order.length + index })).sort((a, b) => a.rank - b.rank).map((entry) => entry.header);
    },
    columns() {
      return this.toggleColumns ? this.orderedHeaders.filter((header) => this.currentVisibleColumns.includes(header.value)) : this.orderedHeaders;
    },
    reorderLabel() {
      return this.headers.find((header) => header.value === this.reorderColumn)?.label;
    },
    // all items wrapped with a stable key (their index in items), as <recycle-scroller /> needs a key field
    keyedItems() {
      return this.items.map((item, index) => ({ key: index, item }));
    },
    rows() {
      let rows = this.keyedItems;
      if (this.search?.trim()) {
        const search = this.search.trim().toLowerCase();
        const columns = this.columns.filter((header2) => header2.searchable !== false);
        rows = rows.filter(
          (row) => columns.some((header2) => this.cellText(row.item[header2.value]).toLowerCase().includes(search))
        );
      }
      const activeFilters = this.activeFilters;
      if (activeFilters.length) {
        rows = rows.filter((row) => activeFilters.every((header2) => this.matchesFilter(header2, this.currentFilters[header2.value], row.item)));
      }
      const header = this.headers.find((header2) => header2.value === this.sortKey);
      if (!this.sortable || !header || !rows.length) {
        return rows;
      }
      const key = header.value;
      const dir = this.sortDirection === "ascending" ? 1 : -1;
      if (typeof header.sort === "function") {
        return [...rows].sort((a, b) => header.sort(a.item[key], b.item[key], a.item, b.item) * dir);
      }
      return rows.map((row) => ({ row, value: this.sortValue(row.item[key], header.sortType) })).sort((a, b) => {
        if (a.value === null || b.value === null) {
          return (a.value === null) - (b.value === null);
        }
        if (typeof a.value === "number" && typeof b.value === "number") {
          return (a.value - b.value) * dir;
        }
        return String(a.value).localeCompare(String(b.value), void 0, { sensitivity: "base", numeric: true }) * dir;
      }).map((entry) => entry.row);
    },
    currentFilterLabels() {
      return {
        ...DEFAULT_FILTER_LABELS,
        ...this.filterLabels
      };
    },
    booleanFilterButtons() {
      const labels = this.currentFilterLabels;
      return ["any", "yes", "no"].map((name) => ({ name, label: labels[name] }));
    },
    // the visible filterable columns with a filter set
    activeFilters() {
      return this.columns.filter((header) => this.isColumnFilterable(header) && !this.isEmptyFilter(this.currentFilters[header.value]));
    },
    // the distinct values of every visible select-filtered column (each element of an array cell), sorted
    columnValues() {
      const values = {};
      this.columns.filter((header) => this.isColumnFilterable(header) && this.columnFilterType(header) === "select" && !header.filterItems).forEach((header) => {
        const set = /* @__PURE__ */ new Set();
        this.items.forEach((item) => {
          this.filterValues(item[header.value]).forEach((value) => {
            if (value !== "") {
              set.add(value);
            }
          });
        });
        values[header.value] = [...set].sort((a, b) => a.localeCompare(b, void 0, { sensitivity: "base", numeric: true }));
      });
      return values;
    },
    pageCount() {
      return Math.max(Math.ceil(this.rows.length / this.currentItemsPerPage), 1);
    },
    pageOffset() {
      return this.currentPage * this.currentItemsPerPage;
    },
    pagedRows() {
      return this.rows.slice(this.pageOffset, this.pageOffset + this.currentItemsPerPage);
    },
    pageInfo() {
      const total = this.rows.length;
      return this.pageInfoLabel.replace("{from}", total ? this.pageOffset + 1 : 0).replace("{to}", this.pageOffset + this.pagedRows.length).replace("{total}", total);
    },
    itemsPerPageDropdownItems() {
      return this.itemsPerPageOptions.map((value) => ({ value, label: String(value) }));
    },
    pagerBindings() {
      return {
        align: "right",
        color: this.color,
        variant: this.variant,
        size: this.itemsFontSize,
        visiblePages: 7,
        ellipsis: true,
        ...this.pagerProps
      };
    },
    // the rows rendered in the hidden measuring grid: the leading rows, plus the row with the longest value of every column
    measuredItems() {
      const items = this.items;
      const indexes = /* @__PURE__ */ new Set();
      for (let i = 0; i < Math.min(MEASURED_LEADING_ROWS, items.length); i++) {
        indexes.add(i);
      }
      this.columns.forEach((header) => {
        let longest = -1;
        let longestIndex = -1;
        items.forEach((item, index) => {
          const length = this.cellText(item[header.value]).length;
          if (length > longest) {
            longest = length;
            longestIndex = index;
          }
        });
        if (longestIndex > -1) {
          indexes.add(longestIndex);
        }
      });
      return [...indexes].map((index) => items[index]);
    },
    rowSize() {
      return this.rowHeight || this.measuredRowHeight || DEFAULT_ROW_HEIGHT;
    },
    // the tracks before the data columns: the expand column, then the selection column
    leadingTracks() {
      return (this.expandableRows ? 1 : 0) + (this.selectableRows ? 1 : 0);
    },
    selectTrack() {
      return this.expandableRows ? 1 : 0;
    },
    // sticky-columns counts the data columns; the expand and selection columns stick with them
    stickyTrackCount() {
      return this.stickyColumns > 0 ? this.leadingTracks + Math.min(this.stickyColumns, this.columns.length) : 0;
    },
    // virtual scrolling with expandable rows: every row has its own size (an expanded one includes its panel)
    scrollerRows() {
      if (!this.expandableRows) {
        return this.rows;
      }
      return this.rows.map((row) => ({
        ...row,
        size: this.isRowExpanded(row.item) ? this.rowSize + (this.expandedHeights[row.key] ?? DEFAULT_EXPANDED_HEIGHT) : this.rowSize
      }));
    },
    // fixed minimum (measured) width for every column, extra space is shared proportionally
    gridTemplateColumns() {
      const columns = this.columns.map((header) => {
        const manual = this.currentColumnWidths[header.value];
        if (manual) {
          return `${manual}px`;
        }
        const width = this.measuredColumnWidths[header.value];
        return width ? `minmax(${width}px, ${width}fr)` : "minmax(0, 1fr)";
      });
      if (this.selectableRows) {
        columns.unshift(this.selectColumnWidth ? `${this.selectColumnWidth}px` : "max-content");
      }
      if (this.expandableRows) {
        columns.unshift(`${EXPAND_COLUMN_WIDTH}px`);
      }
      return columns.join(" ") || "auto";
    },
    columnsMinWidth() {
      return this.columns.reduce((sum, header) => sum + (this.currentColumnWidths[header.value] || this.measuredColumnWidths[header.value] || 0), (this.selectableRows ? this.selectColumnWidth : 0) + (this.expandableRows ? EXPAND_COLUMN_WIDTH : 0));
    },
    // selection state of the rows matching the search (all pages)
    allRowsSelected() {
      return this.rows.length > 0 && this.rows.every((row) => this.isRowSelected(row.item));
    },
    someRowsSelected() {
      return this.rows.some((row) => this.isRowSelected(row.item));
    },
    // the rows area scrolls horizontally (so its scrollbars stay in view), the header follows it
    tableStyle() {
      const style = {
        "--bc-data-table-columns-min-width": `${this.columnsMinWidth}px`,
        "--bc-data-table-grid-columns": this.gridTemplateColumns,
        "--bc-data-table-body-width": this.bodyWidth ? `${this.bodyWidth}px` : "100%",
        // sticky cells stretch to the row's height (to cover what scrolls under them) and align their content themselves
        "--bc-data-table-y-align": this.yAlign,
        "--bc-data-table-x-justify": { left: "flex-start", center: "center", right: "flex-end" }[this.xAlign]
      };
      this.stickyLefts.forEach((left, track) => {
        style[`--bc-data-table-sticky-${track}`] = `${left}px`;
      });
      return style;
    },
    headerRowStyle() {
      return {
        // with filters the cells fill the header's height: labels on top, filters below, the select-all checkbox centered
        alignItems: this.filterable ? "stretch" : this.yAlign,
        // the body's vertical scrollbar takes this space next to the rows
        paddingRight: `${this.scrollbarWidth}px`,
        minWidth: `${this.columnsMinWidth + this.scrollbarWidth}px`
      };
    },
    // paginated rows aren't recycled, so they may grow taller than the measured height
    pagedRowStyle() {
      return {
        alignItems: this.yAlign,
        minHeight: `${this.rowSize}px`,
        // expandable: the cells on the first line, the detail panel on the second
        gridTemplateRows: this.expandableRows ? "minmax(0, 1fr) auto" : null
      };
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        this.zebraRows ? `${baseCss}-zebra-rows` : null,
        this.hoverable ? `${baseCss}-hoverable` : null,
        // paginated: the rows-per-page dropdown opens below the table and must not be clipped
        this.paginatedRows ? null : "overflow-hidden",
        this.resizingColumn ? `${baseCss}-resizing` : null,
        this.reorderColumn ? `${baseCss}-reordering` : null,
        this.stickyTrackCount ? `${baseCss}-has-sticky` : null,
        this.filterable ? `${baseCss}-filterable` : null,
        "w-full"
      ];
    },
    tableWrapperCssClasses() {
      return [
        `${this.baseCss}-table-container`,
        "overflow-hidden"
      ];
    },
    theadCssClasses() {
      return [
        `${this.baseCss}-table-header`,
        "table-layout-thead",
        "select-none",
        this.makeFontSize(this.headersFontSize)
      ];
    },
    theadTrCssClasses() {
      return [
        `${this.baseCss}-table-header-row`
      ];
    },
    tableCssClasses() {
      return [
        `${this.baseCss}-table`
      ];
    },
    thCssClasses() {
      return [
        this.padding,
        this.headersUppercase ? "uppercase" : null,
        this.makeFontWeight(this.headersFontWeight),
        `text-${this.xAlign}`,
        "white-space-nowrap"
      ];
    },
    tBodyCssClasses() {
      return [
        `${this.baseCss}-table-body`,
        this.makeFontSize(this.itemsFontSize),
        `text-${this.xAlign}`
      ];
    },
    tdCssClasses() {
      return [
        `${this.baseCss}-table-cell`,
        "p-1"
      ];
    },
    tBodyTrCssClasses() {
      return [
        `${this.baseCss}-table-body-row`,
        this.clickableRows ? "cursor-pointer" : null,
        this.unselectableRows ? "select-none" : null,
        "table-layout-tr"
      ];
    }
  },
  watch: {
    // re-measure when the measured content changes (the ResizeObserver misses changes that keep the grid's size)
    columns() {
      this.$nextTick(() => {
        this.measure();
        this.observeSticky();
      });
    },
    measuredItems() {
      this.$nextTick(this.measure);
    },
    // switching modes replaces the rows container
    paginatedRows() {
      this.$nextTick(this.observeBody);
    },
    page(value) {
      this.setPage(value);
    },
    itemsPerPage(value) {
      this.setItemsPerPage(value);
    },
    // back to the first page when the filter or the sorting changes
    search() {
      this.setPage(0);
    },
    currentFilters() {
      this.setPage(0);
    },
    // v-model:filters changed by the parent
    filters(value) {
      if (JSON.stringify(value || {}) !== JSON.stringify(this.currentFilters)) {
        this.currentFilters = copyFilters(value);
      }
    },
    sortKey() {
      this.setPage(0);
    },
    sortDirection() {
      this.setPage(0);
    },
    // v-model:column-order changed by the parent (ignored while dragging)
    columnOrder(value) {
      if (!this.reorderColumn && JSON.stringify(value || []) !== JSON.stringify(this.currentColumnOrder)) {
        this.currentColumnOrder = [...value];
      }
    },
    // v-model:column-widths changed by the parent (ignored while dragging)
    columnWidths(value) {
      if (!this.resizingColumn && JSON.stringify(value || {}) !== JSON.stringify(this.currentColumnWidths)) {
        this.currentColumnWidths = { ...value };
      }
    },
    // v-model:visible-columns changed by the parent
    visibleColumns(value) {
      this.currentVisibleColumns = [...value];
    },
    // v-model:selected changed by the parent
    selected(value) {
      const keys = value.map((item) => this.rowKey(item));
      if (keys.length !== this.selectedKeys.size || keys.some((key) => !this.selectedKeys.has(key))) {
        this.selectedKeys = new Set(keys);
      }
    },
    // v-model:expanded changed by the parent
    expanded(value) {
      const keys = value.map((item) => this.rowKey(item));
      if (keys.length !== this.expandedKeys.size || keys.some((key) => !this.expandedKeys.has(key))) {
        this.expandedKeys = new Set(keys);
      }
    },
    stickyTrackCount() {
      this.$nextTick(this.observeSticky);
    },
    // drop the selected keys whose rows are gone (e.g. items reloaded without an item-key)
    items() {
      const keys = new Set(this.items.map((item) => this.rowKey(item)));
      const kept = [...this.selectedKeys].filter((key) => keys.has(key));
      if (kept.length !== this.selectedKeys.size) {
        this.selectedKeys = new Set(kept);
        this.emitSelected();
      }
      const keptExpanded = [...this.expandedKeys].filter((key) => keys.has(key));
      if (keptExpanded.length !== this.expandedKeys.size) {
        this.expandedKeys = new Set(keptExpanded);
        this.emitExpanded();
      }
    },
    // stay on an existing page when the rows shrink
    pageCount(value) {
      if (this.currentPage > value - 1) {
        this.setPage(value - 1);
      }
    }
  },
  mounted() {
    this.init();
  },
  updated() {
    this.syncFilterInputs();
  },
  beforeUnmount() {
    this.resizeObserver?.disconnect();
    this.stickyObserver?.disconnect();
    this.panelObserver?.disconnect();
    cancelAnimationFrame(this.reorderScrollFrame);
  },
  methods: {
    cellSlot(header, item) {
      return header.slot || item[header.value]?.slot;
    },
    // a comparable value for sorting: a number, a string, or null (empty); sortType is one of auto (default), number, date or string
    sortValue(value, sortType = "auto") {
      if (value === null || value === void 0 || value === "") {
        return null;
      }
      if (sortType === "string") {
        return this.cellText(value);
      }
      if (sortType === "date") {
        const time = value instanceof Date ? value.getTime() : Date.parse(String(value).trim().replace(/\s+([+-]\d{2}:?\d{2})$/, "$1"));
        return isNaN(time) ? null : time;
      }
      if (typeof value === "number" || typeof value === "boolean") {
        return Number(value);
      }
      if (value instanceof Date) {
        return value.getTime();
      }
      const text = this.cellText(value).trim();
      if (sortType === "number" || NUMBER_PATTERN.test(text)) {
        const number = parseFloat(text.replace(/[^0-9.\-]/g, ""));
        return isNaN(number) ? sortType === "number" ? null : text : number;
      }
      return text;
    },
    cellText(cell) {
      return Array.isArray(cell) ? cell.join(" ") : String(cell ?? "");
    },
    init() {
      const $el = this.$el;
      const parentStyle = getComputedStyle(this.$parent.$el);
      const parentWidth = parseInt(parentStyle.width, 10);
      const parentPaddingLeft = parseInt(parentStyle.paddingLeft, 10) || 0;
      const parentPaddingRight = parseInt(parentStyle.paddingRight, 10) || 0;
      $el.style.maxWidth = `${parentWidth - parentPaddingRight - parentPaddingLeft}px`;
      $el.classList.remove("hidden");
      this.resizeObserver = new ResizeObserver(() => this.measure());
      this.resizeObserver.observe(this.$refs.measure);
      this.observeBody();
      this.observeSticky();
      this.syncFilterInputs();
    },
    // the header can't be scrolled by the user (overflow: hidden), it mirrors the rows' horizontal scroll
    syncHeaderScroll($event) {
      if (this.$refs.header) {
        this.$refs.header.scrollLeft = $event.target.scrollLeft;
      }
      this.$el.toggleAttribute("data-scrolled-x", $event.target.scrollLeft > 0);
    },
    // horizontal wheel/trackpad scrolling over the header scrolls the rows
    onHeaderWheel($event) {
      const body2 = this.bodyEl();
      if (body2 && $event.deltaX) {
        body2.scrollLeft += $event.deltaX;
      }
    },
    // the rows container: the virtual scroller or the paginated rows
    bodyEl() {
      return this.paginatedRows ? this.$refs.pagedBody : this.$refs.scroller?.$el;
    },
    observeBody() {
      if (this.observedBody) {
        this.resizeObserver.unobserve(this.observedBody);
      }
      this.observedBody = this.bodyEl();
      if (this.observedBody) {
        this.resizeObserver.observe(this.observedBody);
      }
      this.measure();
    },
    // the selection identity of an item: its item-key value, or the item itself
    rowKey(item) {
      return this.itemKey ? item?.[this.itemKey] : toRaw(item);
    },
    isRowSelected(item) {
      return this.selectedKeys.has(this.rowKey(item));
    },
    setRowSelected(item, selected) {
      const key = this.rowKey(item);
      if (selected) {
        this.selectedKeys.add(key);
      } else {
        this.selectedKeys.delete(key);
      }
      this.emitSelected();
    },
    // (de)selects every row matching the search, on all pages
    setAllRowsSelected(selected) {
      this.rows.forEach((row) => {
        const key = this.rowKey(row.item);
        if (selected) {
          this.selectedKeys.add(key);
        } else {
          this.selectedKeys.delete(key);
        }
      });
      this.emitSelected();
    },
    // public: a new plain array of the selected items (the original objects, not reactive proxies), in the order of items; call it through a template ref
    getSelectedRows() {
      return toRaw(this.items).filter((item) => this.isRowSelected(item));
    },
    emitSelected() {
      this.$emit("update:selected", this.getSelectedRows());
    },
    setPage(page) {
      const value = Math.min(Math.max(page, 0), this.pageCount - 1);
      if (value !== this.currentPage) {
        this.currentPage = value;
        this.$emit("update:page", value);
      }
    },
    setItemsPerPage(itemsPerPage) {
      if (itemsPerPage > 0 && itemsPerPage !== this.currentItemsPerPage) {
        const firstRow = this.pageOffset;
        this.currentItemsPerPage = itemsPerPage;
        this.$emit("update:itemsPerPage", itemsPerPage);
        this.setPage(Math.floor(firstRow / itemsPerPage));
      }
    },
    measure() {
      const grid = this.$refs.measure;
      if (!grid) {
        return;
      }
      const headerCells = grid.querySelectorAll("[data-measure-header]");
      const widths = {};
      this.columns.forEach((header, index) => {
        if (headerCells[index]) {
          widths[header.value] = Math.ceil(headerCells[index].getBoundingClientRect().width);
        }
      });
      const selectCell = grid.querySelector("[data-measure-select]");
      this.selectColumnWidth = selectCell ? Math.ceil(selectCell.getBoundingClientRect().width) : 0;
      if (JSON.stringify(widths) !== JSON.stringify(this.measuredColumnWidths)) {
        this.measuredColumnWidths = widths;
      }
      let height = 0;
      grid.querySelectorAll("[data-measure-cell]").forEach((cell) => {
        height = Math.max(height, cell.getBoundingClientRect().height);
      });
      const row = this.bodyEl()?.querySelector(`.${this.baseCss}-table-body-row`);
      const border = row ? parseFloat(getComputedStyle(row).borderBottomWidth) || 0 : 1;
      this.measuredRowHeight = height ? Math.ceil(height + border) : null;
      const body2 = this.bodyEl();
      this.scrollbarWidth = body2 && this.height && !this.paginatedRows ? body2.offsetWidth - body2.clientWidth : 0;
      this.bodyWidth = body2 ? body2.clientWidth : 0;
      this.measureSticky();
    },
    // sticky columns: each offset is the width of the header cells before it (the header has the rows' tracks); not
    // offsetLeft, which includes the shift of a cell that is stuck while scrolled
    measureSticky() {
      const row = this.$refs.header?.firstElementChild;
      const cells = row ? [...row.querySelectorAll(':scope > [role="columnheader"]')].slice(0, this.stickyTrackCount) : [];
      let left = 0;
      const lefts = cells.map((cell) => {
        const offset = left;
        left += cell.getBoundingClientRect().width;
        return Math.round(offset * 100) / 100;
      });
      if (lefts.join() !== this.stickyLefts.join()) {
        this.stickyLefts = lefts;
      }
    },
    // the offsets change with the widths of the sticky header cells (resizing, filters, fonts)
    observeSticky() {
      this.stickyObserver?.disconnect();
      const row = this.$refs.header?.firstElementChild;
      if (!row || !this.stickyTrackCount) {
        this.stickyLefts = [];
        return;
      }
      this.stickyObserver = this.stickyObserver || new ResizeObserver(() => this.measureSticky());
      [...row.querySelectorAll(':scope > [role="columnheader"]')].slice(0, this.stickyTrackCount).forEach((cell) => this.stickyObserver.observe(cell));
      this.measureSticky();
    },
    stickyCellCssClasses(track) {
      if (track >= this.stickyTrackCount) {
        return null;
      }
      return [
        `${this.baseCss}-sticky-cell`,
        track === this.stickyTrackCount - 1 ? `${this.baseCss}-sticky-cell-last` : null
      ];
    },
    // a fixed variable name per track: a changed offset doesn't re-render the rows
    stickyCellStyle(track) {
      return track < this.stickyTrackCount ? { left: `var(--bc-data-table-sticky-${track}, 0px)` } : null;
    },
    // virtual rows have a fixed height: the measured one, plus the detail panel when expanded
    virtualRowStyle(row) {
      return {
        alignItems: this.yAlign,
        height: `${row.size || this.rowSize}px`,
        gridTemplateRows: this.expandableRows ? "minmax(0, 1fr) auto" : null
      };
    },
    // row expansion
    isRowExpanded(item) {
      return this.expandableRows && this.expandedKeys.has(this.rowKey(item));
    },
    toggleRowExpanded(item) {
      this.setRowExpanded(item, !this.isRowExpanded(item));
    },
    // public: expands or collapses a row (single-expand collapses the others)
    setRowExpanded(item, expanded) {
      const key = this.rowKey(item);
      if (expanded) {
        if (this.singleExpand) {
          this.expandedKeys.clear();
        }
        this.expandedKeys.add(key);
      } else {
        this.expandedKeys.delete(key);
      }
      this.emitExpanded();
    },
    // public: collapses every row
    collapseRows() {
      if (this.expandedKeys.size) {
        this.expandedKeys.clear();
        this.emitExpanded();
      }
    },
    emitExpanded() {
      this.$emit("update:expanded", toRaw(this.items).filter((item) => this.expandedKeys.has(this.rowKey(item))));
    },
    expandedPanelId(key) {
      return `${this.id}-expanded-${key}`;
    },
    // virtual scrolling: the detail panels report their heights, which become part of their rows' sizes; the ref
    // function is called with null when the panel goes, and the closure knows which row it was
    observeExpandedPanel(el, key) {
      if (this.paginatedRows) {
        return;
      }
      if (!this.panelObserver) {
        this.panelElements = /* @__PURE__ */ new Map();
        this.panelKeys = /* @__PURE__ */ new WeakMap();
        this.panelObserver = new ResizeObserver((entries) => {
          const heights = {};
          entries.forEach((entry) => {
            const rowKey = this.panelKeys.get(entry.target);
            const height = Math.ceil(entry.target.offsetHeight);
            if (rowKey !== void 0 && height && this.expandedHeights[rowKey] !== height) {
              heights[rowKey] = height;
            }
          });
          if (Object.keys(heights).length) {
            this.expandedHeights = { ...this.expandedHeights, ...heights };
          }
        });
      }
      const previous = this.panelElements.get(key);
      if (previous && previous !== el) {
        this.panelObserver.unobserve(previous);
        this.panelElements.delete(key);
      }
      if (el) {
        this.panelElements.set(key, el);
        this.panelKeys.set(el, key);
        this.panelObserver.observe(el);
      }
    },
    // both arrows are always shown, the one of the column's current sort direction at full opacity
    sortIconCssClasses(key, direction) {
      return [
        `${this.baseCss}-sort-icon`,
        this.sortKey === key && this.sortDirection === direction ? `${this.baseCss}-sort-icon-active` : null
      ];
    },
    ariaSort(key) {
      return this.sortable && this.sortKey === key ? this.sortDirection : null;
    },
    // opens the visible columns menu where the header was right-clicked (flipping and keeping it in the viewport is
    // the popover's job); the context menu key gives no pointer position, the menu then opens under the header's start
    showVisibleColumnsContextMenu($event) {
      if (!this.toggleColumns) {
        return;
      }
      const fromKeyboard = !$event.clientX && !$event.clientY;
      const rect = this.$refs.header.getBoundingClientRect();
      this.columnsMenuPoint = fromKeyboard ? { x: rect.left, y: rect.bottom } : { x: $event.clientX, y: $event.clientY };
      this.columnsMenuVisible = false;
      this.$nextTick(() => {
        this.columnsMenuVisible = true;
      });
    },
    toggleSort(key) {
      if (this.sortKey === key) {
        this.sortDirection = this.sortDirection === "ascending" ? "descending" : "ascending";
      } else {
        this.sortKey = key;
        this.sortDirection = "ascending";
      }
    },
    onDblClick(item) {
      this.$emit("row-dblclick", item);
    },
    onRowClick(item) {
      if (this.expandOnClick) {
        this.toggleRowExpanded(item);
      }
      this.$emit("row-click", item);
    },
    isColumnFilterable(header) {
      return this.filterable && header.filterable !== false;
    },
    columnFilterType(header) {
      return FILTER_TYPES.includes(header.filterType) ? header.filterType : "text";
    },
    filterCssClasses(header) {
      return [
        `${this.baseCss}-filter`,
        `${this.baseCss}-filter-${this.columnFilterType(header)}`,
        "select-text",
        "cursor-auto",
        "mt-1"
      ];
    },
    // the values a select filter compares: the cell's text, or each element of an array cell
    filterValues(value) {
      return Array.isArray(value) ? value.map((element) => this.cellText(element)) : [this.cellText(value)];
    },
    filterOptions(header) {
      return header.filterItems ? header.filterItems.map((value) => String(value)) : this.columnValues[header.value] || [];
    },
    isEmptyFilter(filter) {
      if (filter === null || filter === void 0) {
        return true;
      }
      if (typeof filter === "string") {
        return !filter.trim();
      }
      if (Array.isArray(filter)) {
        return !filter.length;
      }
      if (typeof filter === "object") {
        return (filter.min ?? null) === null && (filter.max ?? null) === null;
      }
      return false;
    },
    matchesFilter(header, filter, item) {
      const value = item[header.value];
      if (typeof header.filter === "function") {
        return Boolean(header.filter(value, filter, item));
      }
      switch (this.columnFilterType(header)) {
        case "number": {
          const number = this.sortValue(value, "number");
          const min = filter.min ?? null;
          const max = filter.max ?? null;
          return typeof number === "number" && (min === null || number >= min) && (max === null || number <= max);
        }
        case "select":
          return this.filterValues(value).some((text) => filter.includes(text));
        case "date": {
          const date = this.filterDate(value);
          return date !== null && date >= filter[0] && date <= filter[filter.length - 1];
        }
        case "boolean":
          return this.filterBoolean(value) === filter;
        default:
          return this.cellText(value).toLowerCase().includes(String(filter).trim().toLowerCase());
      }
    },
    // a cell as an ISO date for the date filter: the date as written for strings starting with one
    // ('2015-08-03T11:36:29 -03:00' is 2015-08-03 wherever the table is viewed), the local date otherwise; null if none
    filterDate(value) {
      if (value === null || value === void 0 || value === "" || typeof value === "boolean") {
        return null;
      }
      const written = typeof value === "string" ? value.trim().slice(0, 10) : null;
      if (written && ISO_DATE.test(written)) {
        return written;
      }
      const time = this.sortValue(value, "date");
      return time === null ? null : toIso(new Date(time));
    },
    // a cell as true/false for the boolean filter, or null (empty or unknown: matches neither)
    filterBoolean(value) {
      if (typeof value === "boolean") {
        return value;
      }
      if (typeof value === "number") {
        return value !== 0;
      }
      const text = typeof value === "string" ? value.trim().toLowerCase() : null;
      return TRUE_TEXTS.includes(text) ? true : FALSE_TEXTS.includes(text) ? false : null;
    },
    booleanFilterSelection(key) {
      const filter = this.currentFilters[key];
      return filter === true ? "yes" : filter === false ? "no" : "any";
    },
    setBooleanFilter(key, name) {
      this.setFilter(key, name === "yes" ? true : name === "no" ? false : null);
    },
    // sets (or, when empty, removes) one column's filter and emits a new filters object
    setFilter(key, value) {
      const filters = copyFilters(this.currentFilters);
      if (this.isEmptyFilter(value)) {
        delete filters[key];
      } else {
        filters[key] = value;
      }
      this.currentFilters = filters;
      this.$emit("update:filters", copyFilters(filters));
    },
    filterBound(key, bound) {
      return this.currentFilters[key]?.[bound] ?? "";
    },
    setFilterBound(key, bound, text) {
      const filter = { ...this.currentFilters[key] };
      const number = parseFloat(text);
      if (isNaN(number)) {
        delete filter[bound];
      } else {
        filter[bound] = number;
      }
      this.setFilter(key, filter);
    },
    selectFilterText(key) {
      const selected = this.currentFilters[key];
      if (!Array.isArray(selected) || !selected.length) {
        return "";
      }
      return selected.length === 1 ? selected[0] : this.currentFilterLabels.selected.replace("{count}", selected.length);
    },
    isFilterOptionChecked(key, option) {
      const selected = this.currentFilters[key];
      return Array.isArray(selected) && selected.includes(option);
    },
    setFilterOption(key, option, checked) {
      const selected = Array.isArray(this.currentFilters[key]) ? this.currentFilters[key].filter((value) => value !== option) : [];
      if (checked) {
        selected.push(option);
      }
      this.setFilter(key, selected);
    },
    setFilterOpen(key, visible) {
      if (visible) {
        this.openFilter = key;
      } else if (this.openFilter === key) {
        this.openFilter = null;
      }
    },
    // pressing the field toggles the list, the clear icon only clears; pointerdown, not click: the field is a <label>
    onSelectFilterPointerDown(key, $event) {
      const target = $event.target;
      if (target.closest(".bc-icon") && !target.closest(".bc-text-field-icon-right")) {
        return;
      }
      this.setFilterOpen(key, this.openFilter !== key);
    },
    onSelectFilterKeyDown(key, $event) {
      if (["Enter", " ", "ArrowDown"].includes($event.key)) {
        $event.preventDefault();
        this.setFilterOpen(key, true);
        setTimeout(() => {
          const panel = (this.$refs.filterPopovers || []).map((popover) => popover.getPanelElement()).find((element) => element);
          panel?.querySelector("input")?.focus({ preventScroll: true });
        }, 50);
      } else if (["Backspace", "Delete"].includes($event.key)) {
        $event.preventDefault();
        this.setFilter(key, []);
      }
    },
    // the text field doesn't pass attributes to its input: the select filters' inputs are made read-only here
    syncFilterInputs() {
      if (!this.filterable || !this.$el?.querySelectorAll) {
        return;
      }
      this.$el.querySelectorAll(`.${this.baseCss}-filter-select input`).forEach((input) => {
        input.readOnly = true;
        input.setAttribute("aria-haspopup", "dialog");
      });
    },
    // public: removes every column filter (also those of hidden columns)
    clearFilters() {
      this.openFilter = null;
      if (Object.keys(this.currentFilters).length) {
        this.currentFilters = {};
        this.$emit("update:filters", {});
      }
    },
    isColumnResizable(header) {
      return this.resizableColumns && header.resizable !== false;
    },
    setColumnWidth(key, width) {
      const value = Math.max(Math.round(width), this.minColumnWidth);
      if (value !== this.currentColumnWidths[key]) {
        this.currentColumnWidths = { ...this.currentColumnWidths, [key]: value };
      }
    },
    emitColumnWidths() {
      this.$emit("update:columnWidths", { ...this.currentColumnWidths });
    },
    // dragging a header's right edge: the column gets a fixed width that follows the pointer (captured, so the
    // drag goes on outside the handle and the click that ends it doesn't sort); the width starts from the rendered one
    startResize(header, $event) {
      if ($event.button !== 0) {
        return;
      }
      $event.preventDefault();
      const handle = $event.currentTarget;
      const startX = $event.clientX;
      const startWidth = handle.parentElement.getBoundingClientRect().width;
      const before = this.currentColumnWidths[header.value];
      this.resizingColumn = header.value;
      handle.setPointerCapture($event.pointerId);
      const onMove = (moveEvent) => this.setColumnWidth(header.value, startWidth + moveEvent.clientX - startX);
      const onEnd = () => {
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("lostpointercapture", onEnd);
        this.resizingColumn = null;
        if (this.currentColumnWidths[header.value] !== before) {
          this.emitColumnWidths();
        }
      };
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("lostpointercapture", onEnd);
    },
    // arrow keys on a focused handle: 10px steps, 50px with Shift
    onResizeKeyDown(header, $event) {
      if (!["ArrowLeft", "ArrowRight"].includes($event.key)) {
        return;
      }
      $event.preventDefault();
      const step = ($event.shiftKey ? 50 : 10) * ($event.key === "ArrowLeft" ? -1 : 1);
      const width = $event.currentTarget.parentElement.getBoundingClientRect().width;
      this.setColumnWidth(header.value, width + step);
      this.emitColumnWidths();
    },
    // back to the measured width
    resetColumnWidth(key) {
      if (this.currentColumnWidths[key]) {
        const widths = { ...this.currentColumnWidths };
        delete widths[key];
        this.currentColumnWidths = widths;
        this.emitColumnWidths();
      }
    },
    // public: every column back to its measured width
    resetColumnWidths() {
      if (Object.keys(this.currentColumnWidths).length) {
        this.currentColumnWidths = {};
        this.emitColumnWidths();
      }
    },
    // a click that ended a column drag doesn't sort
    onHeaderClick(header) {
      if (this.reorderClickBlocked) {
        return;
      }
      if (this.sortable) {
        this.toggleSort(header.value);
      }
    },
    // column reordering: a press on a header (not on its filter or resize handle) becomes a drag once the pointer
    // moves REORDER_THRESHOLD px; the pointer is captured, so the drag goes on outside the header
    startReorder(header, $event) {
      if (!this.reorderableColumns || this.columns.indexOf(header) < this.stickyTrackCount - this.leadingTracks || $event.button !== 0 || $event.target.closest(`.${this.baseCss}-filter, .${this.baseCss}-resize-handle`)) {
        return;
      }
      const cell = $event.currentTarget;
      const startX = $event.clientX;
      const startY = $event.clientY;
      this.reorderClickBlocked = false;
      cell.setPointerCapture($event.pointerId);
      const onMove = (moveEvent) => {
        if (!this.reorderColumn) {
          if (Math.abs(moveEvent.clientX - startX) < REORDER_THRESHOLD && Math.abs(moveEvent.clientY - startY) < REORDER_THRESHOLD) {
            return;
          }
          this.reorderColumn = header.value;
          this.reorderClickBlocked = true;
          this.reorderAutoScroll();
        }
        this.reorderPoint = { x: moveEvent.clientX, y: moveEvent.clientY };
        this.updateDropTarget();
      };
      const onEnd = () => {
        cell.removeEventListener("pointermove", onMove);
        cell.removeEventListener("lostpointercapture", onEnd);
        cancelAnimationFrame(this.reorderScrollFrame);
        if (this.reorderColumn) {
          setTimeout(() => {
            this.reorderClickBlocked = false;
          });
          this.dropColumn(this.reorderColumn, this.dropIndex);
        }
        this.reorderColumn = null;
        this.dropIndex = null;
        this.dropIndicatorLeft = null;
      };
      cell.addEventListener("pointermove", onMove);
      cell.addEventListener("lostpointercapture", onEnd);
    },
    // the gap nearest to the pointer, as an index into the visible columns (0: before the first, columns.length: after
    // the last); no indicator for the gaps on either side of the dragged column, dropping there changes nothing
    updateDropTarget() {
      const row = this.$refs.header?.firstElementChild;
      if (!row) {
        return;
      }
      const cells = [...row.querySelectorAll(":scope > [data-col]")];
      const x = this.reorderPoint.x;
      let index = cells.findIndex((cell) => {
        const rect = cell.getBoundingClientRect();
        return x < rect.left + rect.width / 2;
      });
      if (index === -1) {
        index = cells.length;
      }
      index = Math.max(index, this.stickyTrackCount - this.leadingTracks);
      const from = this.columns.findIndex((header) => header.value === this.reorderColumn);
      if (index === from || index === from + 1) {
        this.dropIndex = null;
        this.dropIndicatorLeft = null;
        return;
      }
      const rowLeft = row.getBoundingClientRect().left;
      const edge = index < cells.length ? cells[index].getBoundingClientRect().left : cells[cells.length - 1].getBoundingClientRect().right;
      this.dropIndex = index;
      this.dropIndicatorLeft = edge - rowLeft;
    },
    // while dragging near the table's left/right edge, scroll the rows (and with them the header), faster closer to it
    reorderAutoScroll() {
      const body2 = this.bodyEl();
      const container = this.$refs.header;
      if (body2 && container && this.reorderColumn) {
        const rect = container.getBoundingClientRect();
        const x = this.reorderPoint.x;
        let step = 0;
        if (x < rect.left + REORDER_SCROLL_EDGE) {
          step = -Math.min(1, (rect.left + REORDER_SCROLL_EDGE - x) / REORDER_SCROLL_EDGE) * REORDER_SCROLL_STEP;
        } else if (x > rect.right - REORDER_SCROLL_EDGE) {
          step = Math.min(1, (x - rect.right + REORDER_SCROLL_EDGE) / REORDER_SCROLL_EDGE) * REORDER_SCROLL_STEP;
        }
        if (step) {
          const before = body2.scrollLeft;
          body2.scrollLeft += step;
          if (body2.scrollLeft !== before) {
            container.scrollLeft = body2.scrollLeft;
            this.updateDropTarget();
          }
        }
      }
      this.reorderScrollFrame = requestAnimationFrame(this.reorderAutoScroll);
    },
    // moves a column before the visible column at index (after the last visible one for columns.length); the new order
    // lists every header, hidden ones keep their places
    dropColumn(value, index) {
      if (index === null || index === void 0) {
        return;
      }
      const order = this.orderedHeaders.map((header) => header.value).filter((key) => key !== value);
      const target = this.columns[index];
      const last = this.columns[this.columns.length - 1];
      const position = target ? order.indexOf(target.value) : order.indexOf(last.value) + 1;
      order.splice(position, 0, value);
      this.currentColumnOrder = order;
      this.$emit("update:columnOrder", [...order]);
    },
    // public: the columns in the order of headers again
    resetColumnOrder() {
      if (this.currentColumnOrder.length) {
        this.currentColumnOrder = [];
        this.$emit("update:columnOrder", []);
      }
    },
    toggleColumn(column) {
      const visible = this.currentVisibleColumns.includes(column);
      const columns = this.orderedHeaders.map((header) => header.value).filter((value) => value === column ? !visible : this.currentVisibleColumns.includes(value));
      this.currentVisibleColumns = columns;
      this.$emit("update:visibleColumns", columns);
    }
  }
};
const _hoisted_1$v = ["aria-rowcount"];
const _hoisted_2$g = {
  class: /* @__PURE__ */ normalizeClass(["sr-only"])
};
const _hoisted_3$b = ["aria-sort", "data-col", "onPointerdown", "onClick"];
const _hoisted_4$7 = ["textContent"];
const _hoisted_5$5 = ["id"];
const _hoisted_6$4 = {
  key: 0,
  class: /* @__PURE__ */ normalizeClass(["flex", "gap-1"])
};
const _hoisted_7$2 = ["aria-label", "aria-valuenow", "aria-valuemin", "onPointerdown", "onDblclick", "onKeydown"];
const _hoisted_8$2 = ["aria-rowindex", "onDblclick", "onClick"];
const _hoisted_9$1 = ["aria-expanded", "aria-controls", "aria-label", "onClick"];
const _hoisted_10$1 = ["data-col"];
const _hoisted_11 = ["id", "aria-colspan"];
const _hoisted_12 = ["aria-rowindex", "onDblclick", "onClick"];
const _hoisted_13 = ["aria-expanded", "aria-controls", "aria-label", "onClick"];
const _hoisted_14 = ["data-col"];
const _hoisted_15 = ["id", "aria-colspan"];
const _hoisted_16 = ["textContent"];
const _hoisted_17 = {
  class: /* @__PURE__ */ normalizeClass(["inline-flex", "align-items-center", "gap-2"])
};
const _hoisted_18 = ["textContent"];
const _hoisted_19 = ["textContent"];
const _hoisted_20 = ["textContent"];
const _hoisted_21 = ["id"];
function _sfc_render$16(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_grid_col = resolveComponent("bc-grid-col");
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_grid = resolveComponent("bc-grid");
  const _component_bc_checkbox = resolveComponent("bc-checkbox");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_popover = resolveComponent("bc-popover");
  const _component_bc_date_picker = resolveComponent("bc-date-picker");
  const _component_bc_btn_group = resolveComponent("bc-btn-group");
  const _component_recycle_scroller = resolveComponent("recycle-scroller");
  const _component_bc_dropdown = resolveComponent("bc-dropdown");
  const _component_bc_pager = resolveComponent("bc-pager");
  const _component_bc_list_item_content = resolveComponent("bc-list-item-content");
  const _component_bc_list_item = resolveComponent("bc-list-item");
  const _component_bc_list = resolveComponent("bc-list");
  return openBlock(), createBlock(_component_bc_container, {
    inert: $props.inert,
    "data-table": $data.id,
    class: normalizeClass([$options.componentCssClasses])
  }, {
    default: withCtx(() => [
      _ctx.$slots["header"] || $props.searchable ? (openBlock(), createBlock(_component_bc_grid, {
        key: 0,
        class: normalizeClass(["mb-2"])
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_grid_col, {
            span: $props.searchable ? 12 - $props.searchInputGridSpan : 12,
            class: normalizeClass(["align-content-center", $props.searchInputAlign === "left" ? "flex-order-1" : null])
          }, {
            default: withCtx(() => [
              renderSlot(_ctx.$slots, "header")
            ]),
            _: 3
          }, 8, ["span", "class"]),
          $props.searchable ? (openBlock(), createBlock(_component_bc_grid_col, {
            key: 0,
            span: $props.searchInputGridSpan,
            class: normalizeClass(["align-content-center"])
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_text_field, {
                block: "",
                value: $data.search,
                "onUpdate:value": _cache[0] || (_cache[0] = ($event) => $data.search = $event),
                clearable: $props.searchInputClearable,
                placeholder: $props.searchableLabel,
                "icon-left": $props.searchableIcon,
                "icon-provider": $props.iconProvider
              }, null, 8, ["value", "clearable", "placeholder", "icon-left", "icon-provider"])
            ]),
            _: 1
          }, 8, ["span"])) : createCommentVNode("", true)
        ]),
        _: 3
      })) : createCommentVNode("", true),
      createElementVNode("div", {
        class: normalizeClass($options.tableWrapperCssClasses)
      }, [
        createElementVNode("div", {
          role: "table",
          "aria-rowcount": $options.rows.length + 1,
          class: normalizeClass($options.tableCssClasses),
          style: normalizeStyle($options.tableStyle)
        }, [
          createElementVNode("div", {
            ref: "header",
            role: "rowgroup",
            class: normalizeClass($options.theadCssClasses),
            onContextmenu: _cache[9] || (_cache[9] = withModifiers((...args) => $options.showVisibleColumnsContextMenu && $options.showVisibleColumnsContextMenu(...args), ["prevent"])),
            onWheelPassive: _cache[10] || (_cache[10] = (...args) => $options.onHeaderWheel && $options.onHeaderWheel(...args))
          }, [
            createElementVNode("div", {
              role: "row",
              "aria-rowindex": "1",
              class: normalizeClass($options.theadTrCssClasses),
              style: normalizeStyle($options.headerRowStyle)
            }, [
              $props.expandableRows ? (openBlock(), createElementBlock("div", {
                key: 0,
                role: "columnheader",
                class: normalizeClass([$options.thCssClasses, `${$data.baseCss}-expand-cell`, $options.stickyCellCssClasses(0)]),
                style: normalizeStyle($options.stickyCellStyle(0)),
                onClick: _cache[1] || (_cache[1] = withModifiers(() => {
                }, ["stop"])),
                onDblclick: _cache[2] || (_cache[2] = withModifiers(() => {
                }, ["stop"]))
              }, [
                createElementVNode("span", _hoisted_2$g, toDisplayString($props.expandRowLabel), 1)
              ], 38)) : createCommentVNode("", true),
              $props.selectableRows ? (openBlock(), createElementBlock("div", {
                key: 1,
                role: "columnheader",
                class: normalizeClass([$options.thCssClasses, `${$data.baseCss}-select-cell`, $options.stickyCellCssClasses($options.selectTrack)]),
                style: normalizeStyle($options.stickyCellStyle($options.selectTrack)),
                onClick: _cache[3] || (_cache[3] = withModifiers(() => {
                }, ["stop"])),
                onDblclick: _cache[4] || (_cache[4] = withModifiers(() => {
                }, ["stop"]))
              }, [
                createVNode(_component_bc_checkbox, {
                  block: false,
                  checked: $options.allRowsSelected,
                  indeterminate: $options.someRowsSelected && !$options.allRowsSelected,
                  "icon-provider": $props.iconProvider,
                  "aria-label": $props.selectAllLabel,
                  "onUpdate:checked": $options.setAllRowsSelected
                }, null, 8, ["checked", "indeterminate", "icon-provider", "aria-label", "onUpdate:checked"])
              ], 38)) : createCommentVNode("", true),
              (openBlock(true), createElementBlock(Fragment, null, renderList($options.columns, (header, index) => {
                return openBlock(), createElementBlock("div", {
                  role: "columnheader",
                  key: header.value,
                  "aria-sort": $options.ariaSort(header.value),
                  class: normalizeClass([$options.thCssClasses, $props.sortable ? ["cursor-pointer", "select-none"] : null, $options.isColumnResizable(header) ? `${$data.baseCss}-resizable-cell` : null, $props.reorderableColumns ? `${$data.baseCss}-reorderable-cell` : null, $data.reorderColumn === header.value ? `${$data.baseCss}-reorder-source` : null, $options.stickyCellCssClasses($options.leadingTracks + index), header.cssClasses || []]),
                  style: normalizeStyle($options.stickyCellStyle($options.leadingTracks + index)),
                  "data-col": header.value,
                  onPointerdown: ($event) => $options.startReorder(header, $event),
                  onClick: ($event) => $options.onHeaderClick(header)
                }, [
                  createElementVNode("span", {
                    textContent: toDisplayString(header.label),
                    class: normalizeClass(["inline-block"])
                  }, null, 8, _hoisted_4$7),
                  $props.sortable ? (openBlock(), createElementBlock("span", {
                    key: 0,
                    class: normalizeClass([`${$data.baseCss}-sort-icons`, "inline-flex", "flex-column", "align-middle", "ml-1"]),
                    "aria-hidden": "true"
                  }, [
                    createVNode(_component_bc_icon, {
                      name: "chevron-up",
                      size: "1.5",
                      provider: $props.iconProvider,
                      class: normalizeClass($options.sortIconCssClasses(header.value, "ascending"))
                    }, null, 8, ["provider", "class"]),
                    createVNode(_component_bc_icon, {
                      name: "chevron-down",
                      size: "1.5",
                      provider: $props.iconProvider,
                      class: normalizeClass($options.sortIconCssClasses(header.value, "descending"))
                    }, null, 8, ["provider", "class"])
                  ], 2)) : createCommentVNode("", true),
                  $options.isColumnFilterable(header) ? (openBlock(), createElementBlock("div", {
                    key: 1,
                    id: `${$data.id}-filter-${index}`,
                    class: normalizeClass($options.filterCssClasses(header)),
                    onClick: _cache[5] || (_cache[5] = withModifiers(() => {
                    }, ["stop"])),
                    onDblclick: _cache[6] || (_cache[6] = withModifiers(() => {
                    }, ["stop"])),
                    onContextmenu: _cache[7] || (_cache[7] = withModifiers(() => {
                    }, ["stop"]))
                  }, [
                    $options.columnFilterType(header) === "number" ? (openBlock(), createElementBlock("div", _hoisted_6$4, [
                      createVNode(_component_bc_text_field, {
                        block: "",
                        type: "number",
                        size: $props.headersFontSize,
                        value: $options.filterBound(header.value, "min"),
                        placeholder: $options.currentFilterLabels.min,
                        "icon-provider": $props.iconProvider,
                        class: normalizeClass(["flex-1", "min-w-0"]),
                        "onUpdate:value": ($event) => $options.setFilterBound(header.value, "min", $event)
                      }, null, 8, ["size", "value", "placeholder", "icon-provider", "onUpdate:value"]),
                      createVNode(_component_bc_text_field, {
                        block: "",
                        type: "number",
                        size: $props.headersFontSize,
                        value: $options.filterBound(header.value, "max"),
                        placeholder: $options.currentFilterLabels.max,
                        "icon-provider": $props.iconProvider,
                        class: normalizeClass(["flex-1", "min-w-0"]),
                        "onUpdate:value": ($event) => $options.setFilterBound(header.value, "max", $event)
                      }, null, 8, ["size", "value", "placeholder", "icon-provider", "onUpdate:value"])
                    ])) : $options.columnFilterType(header) === "select" ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                      createVNode(_component_bc_text_field, {
                        block: "",
                        clearable: "",
                        size: $props.headersFontSize,
                        value: $options.selectFilterText(header.value),
                        placeholder: $options.currentFilterLabels.all,
                        "icon-right": $props.filterSelectIcon,
                        "icon-provider": $props.iconProvider,
                        "onUpdate:value": ($event) => $event === "" && $options.setFilter(header.value, []),
                        onPointerdown: ($event) => $options.onSelectFilterPointerDown(header.value, $event),
                        onKeydown: ($event) => $options.onSelectFilterKeyDown(header.value, $event)
                      }, null, 8, ["size", "value", "placeholder", "icon-right", "icon-provider", "onUpdate:value", "onPointerdown", "onKeydown"]),
                      createVNode(_component_bc_popover, {
                        ref_for: true,
                        ref: "filterPopovers",
                        trigger: "manual",
                        placement: "bottom-start",
                        "match-anchor-width": "",
                        "max-height": "260px",
                        visible: $data.openFilter === header.value,
                        anchor: `#${$data.id}-filter-${index} .bc-text-field-wrapper`,
                        class: normalizeClass(["p-2"]),
                        "onUpdate:visible": ($event) => $options.setFilterOpen(header.value, $event)
                      }, {
                        default: withCtx(() => [
                          createVNode(_component_bc_container, {
                            "data-filter-options": header.value,
                            class: normalizeClass(["flex", "flex-column", "gap-1", _ctx.makeFontSize($props.itemsFontSize)])
                          }, {
                            default: withCtx(() => [
                              (openBlock(true), createElementBlock(Fragment, null, renderList($options.filterOptions(header), (option) => {
                                return openBlock(), createBlock(_component_bc_checkbox, {
                                  key: option,
                                  label: option,
                                  checked: $options.isFilterOptionChecked(header.value, option),
                                  "icon-provider": $props.iconProvider,
                                  "onUpdate:checked": ($event) => $options.setFilterOption(header.value, option, $event)
                                }, null, 8, ["label", "checked", "icon-provider", "onUpdate:checked"]);
                              }), 128)),
                              !$options.filterOptions(header).length ? (openBlock(), createBlock(_component_bc_container, {
                                key: 0,
                                textContent: toDisplayString($props.noMatchingRecordsFoundLabel),
                                class: normalizeClass(["p-1", "opacity-50"])
                              }, null, 8, ["textContent"])) : createCommentVNode("", true)
                            ]),
                            _: 2
                          }, 1032, ["data-filter-options", "class"])
                        ]),
                        _: 2
                      }, 1032, ["visible", "anchor", "onUpdate:visible"])
                    ], 64)) : $options.columnFilterType(header) === "date" ? (openBlock(), createBlock(_component_bc_date_picker, mergeProps({
                      key: 2,
                      block: "",
                      clearable: "",
                      range: "",
                      size: $props.headersFontSize,
                      color: $props.color,
                      value: $data.currentFilters[header.value] || [],
                      placeholder: $options.currentFilterLabels.date,
                      "icon-provider": $props.iconProvider
                    }, { ref_for: true }, $props.filterDatePickerProps, {
                      "onUpdate:value": ($event) => $options.setFilter(header.value, $event)
                    }), null, 16, ["size", "color", "value", "placeholder", "icon-provider", "onUpdate:value"])) : $options.columnFilterType(header) === "boolean" ? (openBlock(), createBlock(_component_bc_btn_group, {
                      key: 3,
                      block: "",
                      exclusive: "",
                      size: $props.headersFontSize,
                      color: $props.color,
                      variant: $props.variant,
                      buttons: $options.booleanFilterButtons,
                      selection: [$options.booleanFilterSelection(header.value)],
                      "icon-provider": $props.iconProvider,
                      "onUpdate:selection": ($event) => $options.setBooleanFilter(header.value, $event[0])
                    }, null, 8, ["size", "color", "variant", "buttons", "selection", "icon-provider", "onUpdate:selection"])) : (openBlock(), createBlock(_component_bc_text_field, {
                      key: 4,
                      block: "",
                      clearable: "",
                      size: $props.headersFontSize,
                      value: $data.currentFilters[header.value] || "",
                      placeholder: $options.currentFilterLabels.text,
                      "icon-provider": $props.iconProvider,
                      "onUpdate:value": ($event) => $options.setFilter(header.value, $event)
                    }, null, 8, ["size", "value", "placeholder", "icon-provider", "onUpdate:value"]))
                  ], 42, _hoisted_5$5)) : createCommentVNode("", true),
                  $options.isColumnResizable(header) ? (openBlock(), createElementBlock("span", {
                    key: 2,
                    role: "separator",
                    "aria-orientation": "vertical",
                    tabindex: "0",
                    "aria-label": $props.resizeColumnLabel.replace("{label}", header.label),
                    "aria-valuenow": $data.currentColumnWidths[header.value] || $data.measuredColumnWidths[header.value],
                    "aria-valuemin": $props.minColumnWidth,
                    class: normalizeClass([`${$data.baseCss}-resize-handle`, $data.resizingColumn === header.value ? `${$data.baseCss}-resize-handle-active` : null]),
                    onPointerdown: ($event) => $options.startResize(header, $event),
                    onClick: _cache[8] || (_cache[8] = withModifiers(() => {
                    }, ["stop"])),
                    onDblclick: withModifiers(($event) => $options.resetColumnWidth(header.value), ["stop"]),
                    onKeydown: ($event) => $options.onResizeKeyDown(header, $event)
                  }, null, 42, _hoisted_7$2)) : createCommentVNode("", true)
                ], 46, _hoisted_3$b);
              }), 128)),
              $data.reorderColumn && $data.dropIndicatorLeft !== null ? (openBlock(), createElementBlock("span", {
                key: 2,
                class: normalizeClass(`${$data.baseCss}-drop-indicator`),
                style: normalizeStyle({ left: `${$data.dropIndicatorLeft}px` }),
                "aria-hidden": "true"
              }, null, 6)) : createCommentVNode("", true)
            ], 6)
          ], 34),
          $props.paginatedRows ? (openBlock(), createElementBlock("div", {
            key: 0,
            ref: "pagedBody",
            role: "rowgroup",
            class: normalizeClass($options.tBodyCssClasses),
            onScrollPassive: _cache[17] || (_cache[17] = (...args) => $options.syncHeaderScroll && $options.syncHeaderScroll(...args))
          }, [
            (openBlock(true), createElementBlock(Fragment, null, renderList($options.pagedRows, (row, index) => {
              return openBlock(), createElementBlock("div", {
                role: "row",
                key: row.key,
                "aria-rowindex": $options.pageOffset + index + 2,
                class: normalizeClass([$options.tBodyTrCssClasses, $props.zebraRows && index % 2 ? `${$data.baseCss}-table-body-row-even` : null, $props.selectableRows && $options.isRowSelected(row.item) ? `${$data.baseCss}-table-body-row-selected` : null, $options.isRowExpanded(row.item) ? `${$data.baseCss}-table-body-row-expanded` : null]),
                style: normalizeStyle($options.pagedRowStyle),
                onDblclick: ($event) => $options.onDblClick(row.item),
                onClick: ($event) => $options.onRowClick(row.item)
              }, [
                $props.expandableRows ? (openBlock(), createElementBlock("div", {
                  key: 0,
                  role: "cell",
                  class: normalizeClass([`${$data.baseCss}-table-cell`, `${$data.baseCss}-expand-cell`, $options.stickyCellCssClasses(0)]),
                  style: normalizeStyle($options.stickyCellStyle(0)),
                  onClick: _cache[11] || (_cache[11] = withModifiers(() => {
                  }, ["stop"])),
                  onDblclick: _cache[12] || (_cache[12] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  createElementVNode("button", {
                    type: "button",
                    "aria-expanded": $options.isRowExpanded(row.item) ? "true" : "false",
                    "aria-controls": $options.isRowExpanded(row.item) ? $options.expandedPanelId(row.key) : null,
                    "aria-label": $props.expandRowLabel,
                    class: normalizeClass([`${$data.baseCss}-expand-button`, $options.isRowExpanded(row.item) ? `${$data.baseCss}-expand-button-open` : null]),
                    onClick: ($event) => $options.toggleRowExpanded(row.item)
                  }, [
                    createVNode(_component_bc_icon, {
                      name: $props.expandIcon,
                      provider: $props.iconProvider
                    }, null, 8, ["name", "provider"])
                  ], 10, _hoisted_9$1)
                ], 38)) : createCommentVNode("", true),
                $props.selectableRows ? (openBlock(), createElementBlock("div", {
                  key: 1,
                  role: "cell",
                  class: normalizeClass([`${$data.baseCss}-table-cell`, `${$data.baseCss}-select-cell`, $options.stickyCellCssClasses($options.selectTrack)]),
                  style: normalizeStyle($options.stickyCellStyle($options.selectTrack)),
                  onClick: _cache[13] || (_cache[13] = withModifiers(() => {
                  }, ["stop"])),
                  onDblclick: _cache[14] || (_cache[14] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  createVNode(_component_bc_checkbox, {
                    block: false,
                    checked: $options.isRowSelected(row.item),
                    "icon-provider": $props.iconProvider,
                    "onUpdate:checked": ($event) => $options.setRowSelected(row.item, $event)
                  }, null, 8, ["checked", "icon-provider", "onUpdate:checked"])
                ], 38)) : createCommentVNode("", true),
                (openBlock(true), createElementBlock(Fragment, null, renderList($options.columns, (header, columnIndex) => {
                  return openBlock(), createElementBlock("div", {
                    role: "cell",
                    key: header.value,
                    class: normalizeClass([$options.tdCssClasses, $options.stickyCellCssClasses($options.leadingTracks + columnIndex), header.cssClasses || [], row.item[header.value]?.cssClasses || []]),
                    style: normalizeStyle($options.stickyCellStyle($options.leadingTracks + columnIndex)),
                    "data-col": header.value
                  }, [
                    $options.cellSlot(header, row.item) ? renderSlot(_ctx.$slots, $options.cellSlot(header, row.item), {
                      data: row.item[header.value]
                    }, void 0, void 0, 0) : (openBlock(), createElementBlock("span", {
                      key: 1,
                      class: normalizeClass(`${$data.baseCss}-cell-text`)
                    }, toDisplayString(row.item[header.value]), 3))
                  ], 14, _hoisted_10$1);
                }), 128)),
                $props.expandableRows && $options.isRowExpanded(row.item) ? (openBlock(), createElementBlock("div", {
                  key: 2,
                  ref_for: true,
                  ref: (el) => $options.observeExpandedPanel(el, row.key),
                  id: $options.expandedPanelId(row.key),
                  role: "cell",
                  "aria-colspan": $options.columns.length + $options.leadingTracks,
                  class: normalizeClass([`${$data.baseCss}-expanded-panel`]),
                  onClick: _cache[15] || (_cache[15] = withModifiers(() => {
                  }, ["stop"])),
                  onDblclick: _cache[16] || (_cache[16] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  renderSlot(_ctx.$slots, "expanded", {
                    item: row.item,
                    index: row.key
                  })
                ], 42, _hoisted_11)) : createCommentVNode("", true)
              ], 46, _hoisted_8$2);
            }), 128)),
            !$options.rows.length ? (openBlock(), createBlock(_component_bc_container, {
              key: 0,
              textContent: toDisplayString($props.noMatchingRecordsFoundLabel),
              class: normalizeClass(["text-center", "p-3", "opacity-50", "text-xs", "uppercase", "font-semibold"])
            }, null, 8, ["textContent"])) : createCommentVNode("", true)
          ], 34)) : (openBlock(), createBlock(_component_recycle_scroller, {
            key: 1,
            ref: "scroller",
            role: "rowgroup",
            "key-field": "key",
            "skip-hover": "",
            "size-field": "size",
            items: $options.scrollerRows,
            "item-size": $props.expandableRows ? null : $options.rowSize,
            "page-mode": !$props.height,
            style: normalizeStyle($props.height ? { height: $props.height } : null),
            class: normalizeClass($options.tBodyCssClasses),
            onScrollPassive: $options.syncHeaderScroll
          }, createSlots({
            default: withCtx(({ item: row, index }) => [
              createElementVNode("div", {
                role: "row",
                "aria-rowindex": index + 2,
                class: normalizeClass([$options.tBodyTrCssClasses, $props.zebraRows && index % 2 ? `${$data.baseCss}-table-body-row-even` : null, $props.selectableRows && $options.isRowSelected(row.item) ? `${$data.baseCss}-table-body-row-selected` : null, $options.isRowExpanded(row.item) ? `${$data.baseCss}-table-body-row-expanded` : null]),
                style: normalizeStyle($options.virtualRowStyle(row)),
                onDblclick: ($event) => $options.onDblClick(row.item),
                onClick: ($event) => $options.onRowClick(row.item)
              }, [
                $props.expandableRows ? (openBlock(), createElementBlock("div", {
                  key: 0,
                  role: "cell",
                  class: normalizeClass([`${$data.baseCss}-table-cell`, `${$data.baseCss}-expand-cell`, $options.stickyCellCssClasses(0)]),
                  style: normalizeStyle($options.stickyCellStyle(0)),
                  onClick: _cache[18] || (_cache[18] = withModifiers(() => {
                  }, ["stop"])),
                  onDblclick: _cache[19] || (_cache[19] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  createElementVNode("button", {
                    type: "button",
                    "aria-expanded": $options.isRowExpanded(row.item) ? "true" : "false",
                    "aria-controls": $options.isRowExpanded(row.item) ? $options.expandedPanelId(row.key) : null,
                    "aria-label": $props.expandRowLabel,
                    class: normalizeClass([`${$data.baseCss}-expand-button`, $options.isRowExpanded(row.item) ? `${$data.baseCss}-expand-button-open` : null]),
                    onClick: ($event) => $options.toggleRowExpanded(row.item)
                  }, [
                    createVNode(_component_bc_icon, {
                      name: $props.expandIcon,
                      provider: $props.iconProvider
                    }, null, 8, ["name", "provider"])
                  ], 10, _hoisted_13)
                ], 38)) : createCommentVNode("", true),
                $props.selectableRows ? (openBlock(), createElementBlock("div", {
                  key: 1,
                  role: "cell",
                  class: normalizeClass([`${$data.baseCss}-table-cell`, `${$data.baseCss}-select-cell`, $options.stickyCellCssClasses($options.selectTrack)]),
                  style: normalizeStyle($options.stickyCellStyle($options.selectTrack)),
                  onClick: _cache[20] || (_cache[20] = withModifiers(() => {
                  }, ["stop"])),
                  onDblclick: _cache[21] || (_cache[21] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  createVNode(_component_bc_checkbox, {
                    block: false,
                    checked: $options.isRowSelected(row.item),
                    "icon-provider": $props.iconProvider,
                    "onUpdate:checked": ($event) => $options.setRowSelected(row.item, $event)
                  }, null, 8, ["checked", "icon-provider", "onUpdate:checked"])
                ], 38)) : createCommentVNode("", true),
                (openBlock(true), createElementBlock(Fragment, null, renderList($options.columns, (header, columnIndex) => {
                  return openBlock(), createElementBlock("div", {
                    role: "cell",
                    key: header.value,
                    class: normalizeClass([$options.tdCssClasses, $options.stickyCellCssClasses($options.leadingTracks + columnIndex), header.cssClasses || [], row.item[header.value]?.cssClasses || []]),
                    style: normalizeStyle($options.stickyCellStyle($options.leadingTracks + columnIndex)),
                    "data-col": header.value
                  }, [
                    $options.cellSlot(header, row.item) ? renderSlot(_ctx.$slots, $options.cellSlot(header, row.item), {
                      data: row.item[header.value]
                    }, void 0, void 0, 0) : (openBlock(), createElementBlock("span", {
                      key: 1,
                      class: normalizeClass(`${$data.baseCss}-cell-text`)
                    }, toDisplayString(row.item[header.value]), 3))
                  ], 14, _hoisted_14);
                }), 128)),
                $props.expandableRows && $options.isRowExpanded(row.item) ? (openBlock(), createElementBlock("div", {
                  key: 2,
                  ref: (el) => $options.observeExpandedPanel(el, row.key),
                  id: $options.expandedPanelId(row.key),
                  role: "cell",
                  "aria-colspan": $options.columns.length + $options.leadingTracks,
                  class: normalizeClass([`${$data.baseCss}-expanded-panel`]),
                  onClick: _cache[22] || (_cache[22] = withModifiers(() => {
                  }, ["stop"])),
                  onDblclick: _cache[23] || (_cache[23] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  renderSlot(_ctx.$slots, "expanded", {
                    item: row.item,
                    index: row.key
                  })
                ], 42, _hoisted_15)) : createCommentVNode("", true)
              ], 46, _hoisted_12)
            ]),
            _: 2
          }, [
            !$options.rows.length ? {
              name: "after",
              fn: withCtx(() => [
                createVNode(_component_bc_container, {
                  textContent: toDisplayString($props.noMatchingRecordsFoundLabel),
                  class: normalizeClass(["text-center", "p-3", "opacity-50", "text-xs", "uppercase", "font-semibold"])
                }, null, 8, ["textContent"])
              ]),
              key: "0"
            } : void 0
          ]), 1032, ["items", "item-size", "page-mode", "style", "class", "onScrollPassive"]))
        ], 14, _hoisted_1$v),
        createElementVNode("div", {
          class: normalizeClass(`${$data.baseCss}-measure`),
          "aria-hidden": "true",
          inert: ""
        }, [
          createElementVNode("div", {
            ref: "measure",
            class: normalizeClass(`${$data.baseCss}-measure-grid`),
            style: normalizeStyle({ gridTemplateColumns: `repeat(${$options.columns.length + ($props.selectableRows ? 1 : 0) || 1}, max-content)` })
          }, [
            createElementVNode("div", {
              class: normalizeClass([`${$data.baseCss}-measure-row`, _ctx.makeFontSize($props.headersFontSize)])
            }, [
              $props.selectableRows ? (openBlock(), createElementBlock("div", {
                key: 0,
                "data-measure-select": "",
                class: normalizeClass([$options.thCssClasses, `${$data.baseCss}-select-cell`])
              }, [
                createVNode(_component_bc_checkbox, {
                  block: false,
                  "icon-provider": $props.iconProvider
                }, null, 8, ["icon-provider"])
              ], 2)) : createCommentVNode("", true),
              (openBlock(true), createElementBlock(Fragment, null, renderList($options.columns, (header) => {
                return openBlock(), createElementBlock("div", {
                  key: header.value,
                  "data-measure-header": "",
                  class: normalizeClass([$options.thCssClasses, header.cssClasses || [], $options.isColumnFilterable(header) ? `${$data.baseCss}-measure-filter-${$options.columnFilterType(header)}` : null])
                }, [
                  createElementVNode("span", {
                    textContent: toDisplayString(header.label),
                    class: normalizeClass(["inline-block"])
                  }, null, 8, _hoisted_16),
                  $props.sortable ? (openBlock(), createElementBlock("span", {
                    key: 0,
                    class: normalizeClass([`${$data.baseCss}-sort-icons`, "inline-flex", "flex-column", "align-middle", "ml-1"]),
                    "aria-hidden": "true"
                  }, [
                    createVNode(_component_bc_icon, {
                      name: "chevron-up",
                      size: "1.5",
                      provider: $props.iconProvider,
                      class: normalizeClass($options.sortIconCssClasses(header.value, "ascending"))
                    }, null, 8, ["provider", "class"]),
                    createVNode(_component_bc_icon, {
                      name: "chevron-down",
                      size: "1.5",
                      provider: $props.iconProvider,
                      class: normalizeClass($options.sortIconCssClasses(header.value, "descending"))
                    }, null, 8, ["provider", "class"])
                  ], 2)) : createCommentVNode("", true)
                ], 2);
              }), 128))
            ], 2),
            (openBlock(true), createElementBlock(Fragment, null, renderList($options.measuredItems, (item, index) => {
              return openBlock(), createElementBlock("div", {
                key: index,
                class: normalizeClass([`${$data.baseCss}-measure-row`, _ctx.makeFontSize($props.itemsFontSize)])
              }, [
                $props.selectableRows ? (openBlock(), createElementBlock("div", {
                  key: 0,
                  "data-measure-cell": "",
                  class: normalizeClass([`${$data.baseCss}-table-cell`, `${$data.baseCss}-select-cell`])
                }, [
                  createVNode(_component_bc_checkbox, {
                    block: false,
                    "icon-provider": $props.iconProvider
                  }, null, 8, ["icon-provider"])
                ], 2)) : createCommentVNode("", true),
                (openBlock(true), createElementBlock(Fragment, null, renderList($options.columns, (header) => {
                  return openBlock(), createElementBlock("div", {
                    key: header.value,
                    "data-measure-cell": "",
                    class: normalizeClass([$options.tdCssClasses, header.cssClasses || [], item[header.value]?.cssClasses || []])
                  }, [
                    $options.cellSlot(header, item) ? renderSlot(_ctx.$slots, $options.cellSlot(header, item), {
                      data: item[header.value]
                    }, void 0, void 0, 0) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                      createTextVNode(toDisplayString(item[header.value]), 1)
                    ], 64))
                  ], 2);
                }), 128))
              ], 2);
            }), 128))
          ], 6)
        ], 2)
      ], 2),
      $props.paginatedRows ? (openBlock(), createElementBlock("div", {
        key: 1,
        class: normalizeClass([`${$data.baseCss}-pagination`, "flex", "flex-wrap", "align-items-center", "justify-content-between", "gap-2", "mt-2", _ctx.makeFontSize($props.itemsFontSize)])
      }, [
        createElementVNode("div", _hoisted_17, [
          $props.itemsPerPageOptions.length ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
            createElementVNode("span", {
              textContent: toDisplayString($props.itemsPerPageLabel),
              class: normalizeClass(["white-space-nowrap"])
            }, null, 8, _hoisted_18),
            createVNode(_component_bc_dropdown, {
              value: [$data.currentItemsPerPage],
              items: $options.itemsPerPageDropdownItems,
              "visible-items": $props.itemsPerPageOptions.length,
              "icon-provider": $props.iconProvider,
              width: "90px",
              "onUpdate:value": _cache[24] || (_cache[24] = ($event) => $options.setItemsPerPage($event[0]))
            }, null, 8, ["value", "items", "visible-items", "icon-provider"])
          ], 64)) : createCommentVNode("", true),
          createElementVNode("span", {
            textContent: toDisplayString($options.pageInfo),
            class: normalizeClass(["white-space-nowrap", "opacity-75"])
          }, null, 8, _hoisted_19)
        ]),
        createVNode(_component_bc_pager, mergeProps($options.pagerBindings, {
          page: $data.currentPage,
          pages: $options.pageCount,
          "icon-provider": $props.iconProvider,
          "onUpdate:page": $options.setPage
        }), null, 16, ["page", "pages", "icon-provider", "onUpdate:page"])
      ], 2)) : createCommentVNode("", true),
      _ctx.$slots["footer"] ? (openBlock(), createBlock(_component_bc_container, { key: 2 }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "footer")
        ]),
        _: 3
      })) : createCommentVNode("", true),
      $data.reorderColumn ? (openBlock(), createElementBlock("div", {
        key: 3,
        class: normalizeClass([`${$data.baseCss}-drag-ghost`, $options.thCssClasses, _ctx.makeFontSize($props.headersFontSize)]),
        style: normalizeStyle({ left: `${$data.reorderPoint.x}px`, top: `${$data.reorderPoint.y}px` }),
        "aria-hidden": "true",
        textContent: toDisplayString($options.reorderLabel)
      }, null, 14, _hoisted_20)) : createCommentVNode("", true),
      $props.toggleColumns ? (openBlock(), createElementBlock(Fragment, { key: 4 }, [
        createElementVNode("span", {
          id: `${$data.id}-columns-menu-anchor`,
          class: normalizeClass(`${$data.baseCss}-columns-menu-anchor`),
          style: normalizeStyle($options.columnsMenuAnchorStyle),
          "aria-hidden": "true"
        }, null, 14, _hoisted_21),
        createVNode(_component_bc_popover, {
          trigger: "manual",
          placement: "bottom-start",
          offset: 2,
          visible: $data.columnsMenuVisible,
          anchor: `#${$data.id}-columns-menu-anchor`,
          width: $props.visibleColumnsContextMenuWidth,
          "max-height": $props.visibleColumnsContextMenuHeight,
          "z-index": $props.visibleColumnsContextMenuZIndex,
          "aria-label": $props.visibleColumnsLabel,
          "onUpdate:visible": _cache[25] || (_cache[25] = ($event) => $data.columnsMenuVisible = $event)
        }, {
          default: withCtx(() => [
            createVNode(_component_bc_list, {
              divider: "",
              hoverable: ""
            }, {
              default: withCtx(() => [
                (openBlock(true), createElementBlock(Fragment, null, renderList($options.orderedHeaders, (header) => {
                  return openBlock(), createBlock(_component_bc_list_item, {
                    key: header.value,
                    class: normalizeClass([$data.currentVisibleColumns.includes(header.value) ? "opacity-100" : "opacity-50"])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_list_item_content, {
                        class: normalizeClass(["px-2", "py-1"])
                      }, {
                        default: withCtx(() => [
                          createVNode(_component_bc_checkbox, {
                            block: "",
                            label: header.label,
                            checked: $data.currentVisibleColumns.includes(header.value),
                            "icon-provider": $props.iconProvider,
                            class: normalizeClass(["text-sm"]),
                            "onUpdate:checked": ($event) => $options.toggleColumn(header.value)
                          }, null, 8, ["label", "checked", "icon-provider", "onUpdate:checked"])
                        ]),
                        _: 2
                      }, 1024)
                    ]),
                    _: 2
                  }, 1032, ["class"]);
                }), 128))
              ]),
              _: 1
            })
          ]),
          _: 1
        }, 8, ["visible", "anchor", "width", "max-height", "z-index", "aria-label"])
      ], 64)) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["inert", "data-table", "class"]);
}
const BcDataTable = /* @__PURE__ */ _export_sfc(_sfc_main$18, [["render", _sfc_render$16]]);
BcDataTable.install = (Vue) => {
  Vue.component(BcDataTable.name, BcDataTable);
};
const pickerField = {
  data() {
    return {
      // the field's text: the formatted value, or what is being typed
      inputText: "",
      // the value prop, normalized; updated on emitting, so the picker also works without v-model:value and
      // doesn't emit the same value twice before the prop comes back
      currentValue: this.normalizeValue(this.value),
      // the value at the last change event (or set from outside): change is emitted when a final value differs
      committedValue: this.normalizeValue(this.value),
      isVisible: this.visible
    };
  },
  emits: [
    "change",
    "update:value",
    "update:visible"
  ],
  watch: {
    // a value set from outside (not one of ours coming back) is taken as it is, without a change event
    value(value) {
      const normalized = this.normalizeValue(value);
      if (!this.isSameValue(normalized)) {
        this.currentValue = normalized;
        this.committedValue = normalized;
      }
    },
    currentValue() {
      const typing = this.getInput() === document.activeElement;
      const parsed = this.parseText(this.inputText);
      if (!typing || !parsed.valid || !this.isSameValue(parsed.value)) {
        this.inputText = this.formattedValue;
      }
    },
    visible(value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false);
      }
    },
    isVisible() {
      this.syncInputAttributes();
    },
    editable() {
      this.syncInputAttributes();
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? ["block", "w-full"] : ["inline-block", "align-middle"]
      ];
    },
    componentStyle() {
      return {
        width: this.block ? null : this.width
      };
    },
    isInteractive() {
      return !this.disabled && !this.inert && !this.readonly;
    },
    currentPopoverProps() {
      return {
        placement: this.placement,
        // at least as wide as the field, the panel's content centered in it
        matchAnchorWidth: true,
        ...this.popoverProps
      };
    },
    formattedValue() {
      return this.formatValue(this.currentValue);
    }
  },
  props: {
    block: {
      type: Boolean,
      default: true
    },
    clearable: {
      type: Boolean,
      default: false
    },
    closeOnSelect: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    editable: {
      type: Boolean,
      default: true
    },
    error: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    locale: {
      type: String
    },
    name: {
      type: String
    },
    placeholder: {
      type: String
    },
    placement: {
      type: String,
      default: "bottom-start"
    },
    popoverProps: {
      type: Object,
      default() {
        return {};
      }
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "sm"
    },
    textFieldProps: {
      type: Object,
      default() {
        return {};
      }
    },
    variant: {
      type: String,
      default: "solid"
    },
    visible: {
      type: Boolean,
      default: false
    }
  },
  mounted() {
    this.inputText = this.formattedValue;
    this.syncInputAttributes();
  },
  methods: {
    getInput() {
      const field = this.$refs.field;
      return field ? field.$refs.input : null;
    },
    getPanelElement() {
      const popover = this.$refs.popover;
      return popover ? popover.getPanelElement() : null;
    },
    // the text field doesn't pass attributes to its input: set the native ones here
    syncInputAttributes() {
      const input = this.getInput();
      if (!input) {
        return;
      }
      input.readOnly = !this.editable || this.readonly;
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-haspopup", "dialog");
      input.setAttribute("aria-expanded", this.isVisible ? "true" : "false");
      input.setAttribute("aria-controls", this.$refs.popover.id);
    },
    isSameValue(value) {
      return JSON.stringify(value) === JSON.stringify(this.currentValue);
    },
    emitValue(value) {
      if (!this.isSameValue(value)) {
        this.currentValue = value;
        this.$emit("update:value", value);
      }
    },
    // a final value (picked, cleared, or typed and confirmed): change, unless it is the last one again
    emitChange() {
      if (JSON.stringify(this.currentValue) !== JSON.stringify(this.committedValue)) {
        this.committedValue = this.currentValue;
        this.$emit("change", this.currentValue);
      }
    },
    // the value follows the typing as soon as the text is valid
    onInput(text) {
      if (text === null) {
        this.clear();
        return;
      }
      this.inputText = text;
      const parsed = this.parseText(text);
      if (parsed.valid) {
        this.emitValue(parsed.value);
      }
    },
    // Enter, leaving the field or closing: a valid text is formatted, an invalid one goes back to the value
    commitText() {
      const parsed = this.parseText(this.inputText);
      if (parsed.valid) {
        this.emitValue(parsed.value);
        this.inputText = this.formatValue(parsed.value);
      } else {
        this.inputText = this.formattedValue;
      }
      this.emitChange();
    },
    onKeyDown($event) {
      if (!this.isInteractive) {
        return;
      }
      if ($event.key === "ArrowDown") {
        $event.preventDefault();
        this.open();
        this.focusPanel();
      } else if ($event.key === "Enter") {
        $event.preventDefault();
        this.commitText();
        this.close();
      }
    },
    // pressing the field opens, the field's icon toggles; other icons (clear) do neither. pointerdown, not click:
    // the field is a <label>, whose clicks are repeated on the input
    onPointerDown($event) {
      if (!this.isInteractive) {
        return;
      }
      const target = $event.target;
      if (target.closest(".bc-text-field-icon-right")) {
        this.toggle();
      } else if (!target.closest(".bc-icon") && target.closest(".bc-text-field-wrapper")) {
        this.open();
      }
    },
    // the focus left the field (and isn't in the panel): take the typed text, close when it went elsewhere
    onFocusOut($event) {
      const target = $event.relatedTarget;
      const panel = this.getPanelElement();
      if (target && (this.$el.contains(target) || panel && panel.contains(target))) {
        return;
      }
      this.commitText();
      if (target) {
        this.close();
      }
    },
    setVisible(value, emit = true) {
      if (value && !this.isInteractive) {
        return;
      }
      if (value === this.isVisible) {
        return;
      }
      this.isVisible = value;
      if (!value) {
        this.commitText();
      }
      if (emit) {
        this.$emit("update:visible", value);
      }
    },
    // waits for the panel to be rendered and positioned (it is hidden until then, and can't take the focus)
    focusPanel(attempts = 10) {
      if (this.focusPanelContent()) {
        return;
      }
      if (attempts > 0) {
        requestAnimationFrame(() => this.focusPanel(attempts - 1));
      }
    },
    // public: sets the value, e.g. from buttons in the footer slot
    select(value) {
      const panel = this.getPanelElement();
      const hadFocus = panel && panel.contains(document.activeElement);
      this.emitValue(value);
      this.inputText = this.formatValue(value);
      this.emitChange();
      if (this.closeOnSelect) {
        this.close();
        if (hadFocus) {
          this.focus();
        }
      }
    },
    // public
    clear() {
      this.inputText = "";
      this.emitValue(this.emptyValue());
      this.emitChange();
    },
    // public
    open() {
      this.setVisible(true);
    },
    // public
    close() {
      this.setVisible(false);
    },
    // public
    toggle() {
      this.setVisible(!this.isVisible);
    },
    // public: focuses the text field
    focus() {
      const input = this.getInput();
      if (input) {
        input.focus({ preventScroll: true });
      }
    }
  }
};
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const _sfc_main$17 = {
  name: "BcDatePicker",
  mixins: [
    methods,
    pickerField
  ],
  data() {
    return {
      id: `bc-date-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss("date-picker")
    };
  },
  emits: [
    "update:month"
  ],
  watch: {
    range() {
      this.currentValue = this.normalizeValue(this.value);
      this.committedValue = this.currentValue;
    },
    currentFormat() {
      this.inputText = this.formattedValue;
    }
  },
  computed: {
    // the format prop, or the locale's numeric date pattern (e.g. 'dd.MM.yyyy')
    currentFormat() {
      return this.format || localeFormat(this.locale);
    },
    currentPlaceholder() {
      if (this.placeholder !== void 0) {
        return this.placeholder;
      }
      const format = this.currentFormat.toLowerCase();
      return this.range ? `${format}${this.separator}${format}` : format;
    },
    // splits a typed range at the separator (with any spacing) or at a spaced hyphen
    rangeSplitter() {
      const separator = this.separator.trim();
      return new RegExp(separator ? `\\s*${escapeRegExp(separator)}\\s*|\\s+-\\s+` : "\\s+-\\s+");
    }
  },
  props: {
    allowDisabledInRange: {
      type: Boolean,
      default: false
    },
    calendarProps: {
      type: Object,
      default() {
        return {};
      }
    },
    disabledDates: {
      type: [Array, Function]
    },
    firstDayOfWeek: {
      type: Number,
      default: 1
    },
    format: {
      type: String
    },
    icon: {
      type: String,
      default: "calendar-month"
    },
    max: {
      type: String
    },
    maxRange: {
      type: Number
    },
    min: {
      type: String
    },
    minRange: {
      type: Number
    },
    month: {
      type: String
    },
    months: {
      type: Number,
      default: 1
    },
    monthsBefore: {
      type: Number,
      default: 0
    },
    monthYearPicker: {
      type: Boolean,
      default: true
    },
    range: {
      type: Boolean,
      default: false
    },
    separator: {
      type: String,
      default: " – "
    },
    showOutsideDays: {
      type: Boolean,
      default: true
    },
    showWeekNumbers: {
      type: Boolean,
      default: false
    },
    value: {
      type: [String, Array]
    },
    weekdayFormat: {
      type: String,
      default: "short"
    },
    width: {
      type: String,
      default: "16em"
    }
  },
  methods: {
    isDateAllowed(date) {
      if (this.min && date < this.min || this.max && date > this.max) {
        return false;
      }
      if (typeof this.disabledDates === "function") {
        return !this.disabledDates(date);
      }
      return !(Array.isArray(this.disabledDates) && this.disabledDates.includes(date));
    },
    // ISO strings only: a string (or null) for a single date, an array of two sorted dates (or none) for a range
    normalizeValue(value) {
      const dates = (Array.isArray(value) ? value : [value]).filter((date) => typeof date === "string" && ISO_DATE.test(date));
      if (this.range) {
        return dates.length === 2 ? [...dates].sort() : [];
      }
      return dates[0] || null;
    },
    emptyValue() {
      return this.range ? [] : null;
    },
    // typed text -> { valid, value }: empty is valid (no value), dates must exist and be selectable
    parseText(text) {
      const trimmed = (text || "").trim();
      if (!trimmed) {
        return {
          valid: true,
          value: this.emptyValue()
        };
      }
      const parse = (part) => {
        const date = parseDate(part, this.currentFormat);
        return date && this.isDateAllowed(date) ? date : null;
      };
      if (!this.range) {
        const date = parse(trimmed);
        return {
          valid: !!date,
          value: date
        };
      }
      const dates = trimmed.split(this.rangeSplitter).map(parse);
      const valid = dates.length === 2 && dates.every((date) => date) && isRangeAllowed(...dates.sort(), {
        minRange: this.minRange,
        maxRange: this.maxRange,
        allowDisabled: this.allowDisabledInRange,
        isDisabled: (date) => !this.isDateAllowed(date)
      });
      return {
        valid,
        value: valid ? dates : null
      };
    },
    formatValue(value) {
      if (Array.isArray(value)) {
        return value.length ? value.map((date) => formatDate(date, this.currentFormat)).join(this.separator) : "";
      }
      return value ? formatDate(value, this.currentFormat) : "";
    },
    focusPanelContent() {
      const calendar = this.$refs.calendar;
      if (!calendar) {
        return false;
      }
      calendar.focus();
      return calendar.$el.contains(document.activeElement);
    }
  }
};
function _sfc_render$15(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_calendar = resolveComponent("bc-calendar");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_popover = resolveComponent("bc-popover");
  return openBlock(), createBlock(_component_bc_container, {
    id: $data.id,
    class: normalizeClass(_ctx.componentCssClasses),
    style: normalizeStyle(_ctx.componentStyle),
    onPointerdown: _ctx.onPointerDown,
    onFocusout: _ctx.onFocusOut
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_text_field, mergeProps({ ref: "field" }, _ctx.textFieldProps, {
        value: _ctx.inputText,
        label: _ctx.label,
        hint: _ctx.hint,
        placeholder: $options.currentPlaceholder,
        clearable: _ctx.clearable,
        error: _ctx.error,
        name: _ctx.name,
        "icon-right": $props.icon,
        "icon-provider": _ctx.iconProvider,
        disabled: _ctx.disabled,
        inert: _ctx.inert,
        readonly: _ctx.readonly,
        size: _ctx.size,
        roundness: _ctx.roundness,
        "labels-uppercase": _ctx.labelsUppercase,
        block: true,
        autocomplete: "off",
        "icon-cursor": "pointer",
        "onUpdate:value": _ctx.onInput,
        onKeydown: _ctx.onKeyDown
      }), null, 16, ["value", "label", "hint", "placeholder", "clearable", "error", "name", "icon-right", "icon-provider", "disabled", "inert", "readonly", "size", "roundness", "labels-uppercase", "onUpdate:value", "onKeydown"]),
      createVNode(_component_bc_popover, mergeProps({ ref: "popover" }, _ctx.currentPopoverProps, {
        visible: _ctx.isVisible,
        anchor: `#${$data.id} .bc-text-field-wrapper`,
        disabled: !_ctx.isInteractive,
        class: ["p-2"],
        trigger: "manual",
        "onUpdate:visible": _ctx.setVisible,
        onFocusout: _ctx.onFocusOut
      }), {
        default: withCtx(() => [
          createVNode(_component_bc_container, {
            class: normalizeClass(["flex", "justify-content-center"])
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_calendar, mergeProps({ ref: "calendar" }, $props.calendarProps, {
                value: _ctx.currentValue,
                month: $props.month,
                "allow-disabled-in-range": $props.allowDisabledInRange,
                "max-range": $props.maxRange,
                "min-range": $props.minRange,
                "month-year-picker": $props.monthYearPicker,
                color: _ctx.color,
                variant: _ctx.variant,
                size: _ctx.size,
                "disabled-dates": $props.disabledDates,
                "first-day-of-week": $props.firstDayOfWeek,
                "icon-provider": _ctx.iconProvider,
                locale: _ctx.locale,
                max: $props.max,
                min: $props.min,
                months: $props.months,
                "months-before": $props.monthsBefore,
                range: $props.range,
                "show-outside-days": $props.showOutsideDays,
                "show-week-numbers": $props.showWeekNumbers,
                "weekday-format": $props.weekdayFormat,
                "onUpdate:value": _ctx.select,
                "onUpdate:month": _cache[0] || (_cache[0] = ($event) => _ctx.$emit("update:month", $event))
              }), createSlots({ _: 2 }, [
                _ctx.$slots.day ? {
                  name: "day",
                  fn: withCtx((day) => [
                    renderSlot(_ctx.$slots, "day", normalizeProps(guardReactiveProps(day)))
                  ]),
                  key: "0"
                } : void 0
              ]), 1040, ["value", "month", "allow-disabled-in-range", "max-range", "min-range", "month-year-picker", "color", "variant", "size", "disabled-dates", "first-day-of-week", "icon-provider", "locale", "max", "min", "months", "months-before", "range", "show-outside-days", "show-week-numbers", "weekday-format", "onUpdate:value"])
            ]),
            _: 3
          }),
          _ctx.$slots.footer ? (openBlock(), createBlock(_component_bc_container, {
            key: 0,
            class: normalizeClass([`${$data.baseCss}-footer`, "pt-2"])
          }, {
            default: withCtx(() => [
              renderSlot(_ctx.$slots, "footer", {
                select: _ctx.select,
                clear: _ctx.clear,
                close: _ctx.close
              })
            ]),
            _: 3
          }, 8, ["class"])) : createCommentVNode("", true)
        ]),
        _: 3
      }, 16, ["visible", "anchor", "disabled", "onUpdate:visible", "onFocusout"])
    ]),
    _: 3
  }, 8, ["id", "class", "style", "onPointerdown", "onFocusout"]);
}
const BcDatePicker = /* @__PURE__ */ _export_sfc(_sfc_main$17, [["render", _sfc_render$15]]);
BcDatePicker.install = (Vue) => {
  Vue.component(BcDatePicker.name, BcDatePicker);
};
const DEFAULT_LABELS$j = {
  dismiss: "Close"
};
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
const _sfc_main$16 = {
  name: "BcDialogBox",
  data() {
    return {
      id: `bc-dialog-box-${this.uuid()}`,
      titleBarHeight: null,
      // the element focused before the dialog opened, focused again when it closes
      returnFocus: null,
      baseCss: this.componentBaseCss("dialog-box")
    };
  },
  mixins: [
    methods
  ],
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$j,
        ...this.labels
      };
    },
    // a full-screen dialog covers the page, so it is modal too
    isModal() {
      return this.modal || this.fullScreen;
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        this.baseCss,
        "fixed",
        "top-0",
        "right-0",
        "bottom-0",
        "left-0",
        this.titleBar ? `${baseCss}-title-bar` : null,
        this.modal && !this.fullScreen ? null : ["pointer-events-none", `${this.baseCss}-modal-inert`],
        this.modalInert ? `${baseCss}-modal-inert` : null,
        this.backdropBlur ? "bc-dialog-box-backdrop-blur" : null,
        this.fullScreen ? `${baseCss}-full-screen` : null
      ];
    },
    titleBarCssClasses() {
      return [
        "select-none",
        `bg-${this.titleColor}-solid`
      ];
    },
    cardCssClasses() {
      const fullScreen = this.fullScreen;
      return [
        "fixed",
        fullScreen ? "top-0" : "top-50",
        fullScreen ? "left-0" : "left-50",
        fullScreen ? null : "-translate-50",
        fullScreen ? "h-device" : null,
        "transition-all",
        "transition-duration-100",
        "pointer-events-all"
      ];
    },
    style() {
      return {
        zIndex: this.zIndex
      };
    },
    cardStyle() {
      return {
        minWidth: this.minWidth,
        maxWidth: this.maxWidth
      };
    }
  },
  emits: [
    "update:visible"
  ],
  props: {
    backdropBlur: {
      type: Boolean,
      default: true
    },
    contentHeight: {
      type: String
    },
    contentOverflow: {
      type: String
    },
    contentPadding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    },
    dismissButton: {
      type: Boolean,
      default: true
    },
    dismissOnRouteChange: {
      type: Boolean,
      default: true
    },
    elevation: {
      type: String,
      default: "3xl"
    },
    fullScreen: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    maxWidth: {
      type: String,
      default: "60%"
    },
    minWidth: {
      type: String,
      default: "480px"
    },
    modal: {
      type: Boolean,
      default: true
    },
    modalInert: {
      type: Boolean,
      default: false
    },
    persistent: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: "xl"
    },
    title: {
      type: [
        Number,
        String
      ]
    },
    titleBar: {
      type: Boolean,
      default: true
    },
    titleColor: {
      type: String,
      default: "primary"
    },
    titleDivider: {
      type: Boolean,
      default: true
    },
    titleFontSize: {
      type: String
    },
    titleFontWeight: {
      type: String
    },
    visible: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 1e3
    }
  },
  watch: {
    visible(value) {
      if (value) {
        this.onOpened();
      } else {
        this.onClosed();
      }
      if (this.visible && this.fullScreen) {
        this.awaitForElement(`#${this.id}-title-bar`).then((element) => {
          this.titleBarHeight = element.offsetHeight;
        });
      }
    },
    "$route.path"() {
      this.dismiss();
    }
  },
  mounted() {
    if (this.visible) {
      this.onOpened();
    }
  },
  beforeUnmount() {
    if (this.visible) {
      this.onClosed();
    }
  },
  methods: {
    // a modal dialog takes the focus (the dialog itself, so screen readers start with its title)
    onOpened() {
      this.returnFocus = document.activeElement;
      if (!this.isModal) {
        return;
      }
      this.$nextTick(() => {
        const card = this.getCardElement();
        if (card && !card.contains(document.activeElement)) {
          card.focus({ preventScroll: true });
        }
      });
    },
    // the focus goes back where it was, if the dialog had it
    onClosed() {
      const element = this.returnFocus;
      this.returnFocus = null;
      const card = this.getCardElement();
      const focusInside = card && card.contains(document.activeElement);
      if ((this.isModal || focusInside) && element && typeof element.focus === "function" && document.contains(element)) {
        element.focus({ preventScroll: true });
      }
    },
    getCardElement() {
      const card = this.$refs.card;
      return card ? card.$el : null;
    },
    focusableElements() {
      const card = this.getCardElement();
      if (!card) {
        return [];
      }
      return [...card.querySelectorAll(FOCUSABLE)].filter((element) => element.offsetParent !== null || element === document.activeElement);
    },
    onKeyDown($event) {
      if ($event.key === "Escape" && !$event.defaultPrevented) {
        if (!this.persistent || this.titleBar && this.dismissButton) {
          $event.preventDefault();
          this.dismiss();
        }
        return;
      }
      if ($event.key === "Tab" && this.isModal) {
        const elements = this.focusableElements();
        if (!elements.length) {
          $event.preventDefault();
          return;
        }
        const first = elements[0];
        const last = elements[elements.length - 1];
        const card = this.getCardElement();
        if ($event.shiftKey && (document.activeElement === first || document.activeElement === card)) {
          $event.preventDefault();
          last.focus();
        } else if (!$event.shiftKey && document.activeElement === last) {
          $event.preventDefault();
          first.focus();
        }
      }
    },
    dismiss() {
      this.$emit("update:visible", false);
    },
    onDialogBodyClick($event) {
      this.$emitter.emit("bc-dropdown-hide", $event);
    }
  }
};
const _hoisted_1$u = ["title", "aria-label"];
function _sfc_render$14(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_card_title = resolveComponent("bc-card-title");
  const _component_bc_divider = resolveComponent("bc-divider");
  const _component_bc_card_text = resolveComponent("bc-card-text");
  const _component_bc_card = resolveComponent("bc-card");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  const _directive_scroll_lock = resolveDirective("scroll-lock");
  return openBlock(), createBlock(Transition, {
    name: "dialog-pop",
    "data-dialog-box-id": $data.id
  }, {
    default: withCtx(() => [
      $props.visible ? withDirectives((openBlock(), createBlock(_component_bc_container, {
        key: 0,
        onClick: _cache[1] || (_cache[1] = ($event) => $props.persistent ? null : $options.dismiss()),
        style: normalizeStyle($options.style),
        display: "initial",
        class: normalizeClass($options.componentCssClasses)
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_card, {
            ref: "card",
            role: "dialog",
            tabindex: "-1",
            "aria-modal": $options.isModal ? "true" : null,
            "aria-labelledby": $props.titleBar && $props.title ? `${$data.id}-title` : null,
            "aria-label": $props.titleBar && $props.title ? null : $props.title,
            onKeydown: $options.onKeyDown,
            onClick: withModifiers($options.onDialogBodyClick, ["stop"]),
            style: normalizeStyle($options.cardStyle),
            class: normalizeClass($options.cardCssClasses),
            elevation: $props.fullScreen ? "none" : $props.elevation,
            roundness: $props.fullScreen ? "none" : $props.roundness,
            "border-width": 0
          }, {
            default: withCtx(() => [
              $props.titleBar ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createVNode(_component_bc_card_title, {
                  id: `${$data.id}-title-bar`,
                  "font-size": $props.titleFontSize,
                  "font-weight": $props.titleFontWeight,
                  class: normalizeClass($options.titleBarCssClasses)
                }, {
                  default: withCtx(() => [
                    createVNode(_component_bc_table_layout, { "y-align": "middle" }, {
                      default: withCtx(() => [
                        createVNode(_component_bc_table_layout_row, null, {
                          default: withCtx(() => [
                            $props.icon ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                              key: 0,
                              "x-align": "center",
                              class: normalizeClass([`${$data.baseCss}-title-bar-icon-cell`])
                            }, {
                              default: withCtx(() => [
                                createVNode(_component_bc_icon, {
                                  name: $props.icon,
                                  provider: $props.iconProvider,
                                  onDblclick: $options.dismiss,
                                  class: normalizeClass(["cursor-pointer"])
                                }, null, 8, ["name", "provider", "onDblclick"])
                              ]),
                              _: 1
                            }, 8, ["class"])) : createCommentVNode("", true),
                            createVNode(_component_bc_table_layout_cell, {
                              class: normalizeClass(["px-1", "w-full"])
                            }, {
                              default: withCtx(() => [
                                createVNode(_component_bc_container, {
                                  id: `${$data.id}-title`,
                                  textContent: toDisplayString($props.title),
                                  class: normalizeClass(["truncate"])
                                }, null, 8, ["id", "textContent"])
                              ]),
                              _: 1
                            }),
                            $props.dismissButton ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                              key: 1,
                              "x-align": "center",
                              class: normalizeClass([`${$data.baseCss}-title-bar-icon-cell`])
                            }, {
                              default: withCtx(() => [
                                createElementVNode("button", {
                                  type: "button",
                                  title: $options.currentLabels.dismiss,
                                  "aria-label": $options.currentLabels.dismiss,
                                  class: normalizeClass([`${$data.baseCss}-dismiss`, "cursor-pointer"]),
                                  onClick: _cache[0] || (_cache[0] = (...args) => $options.dismiss && $options.dismiss(...args))
                                }, [
                                  createVNode(_component_bc_icon, {
                                    name: "close",
                                    provider: $props.iconProvider
                                  }, null, 8, ["provider"])
                                ], 10, _hoisted_1$u)
                              ]),
                              _: 1
                            }, 8, ["class"])) : createCommentVNode("", true)
                          ]),
                          _: 1
                        })
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }, 8, ["id", "font-size", "font-weight", "class"]),
                $props.titleDivider ? (openBlock(), createBlock(_component_bc_divider, { key: 0 })) : createCommentVNode("", true)
              ], 64)) : createCommentVNode("", true),
              createVNode(_component_bc_card_text, {
                height: $props.contentHeight,
                padding: $props.contentPadding,
                overflow: $props.fullScreen ? "auto" : $props.contentOverflow
              }, {
                default: withCtx(() => [
                  renderSlot(_ctx.$slots, "default")
                ]),
                _: 3
              }, 8, ["height", "padding", "overflow"])
            ]),
            _: 3
          }, 8, ["aria-modal", "aria-labelledby", "aria-label", "onKeydown", "onClick", "style", "class", "elevation", "roundness"]),
          $props.fullScreen ? (openBlock(), createBlock(_component_bc_reactive_style, { key: 0 }, {
            default: withCtx(() => [
              createTextVNode(" ." + toDisplayString($data.baseCss) + '[data-dialog-box-id="' + toDisplayString($data.id) + '"] > .bc-card > .bc-card-text { height: calc(100dvh - ' + toDisplayString($data.titleBarHeight) + "px) } ", 1)
            ]),
            _: 1
          })) : createCommentVNode("", true)
        ]),
        _: 3
      }, 8, ["style", "class"])), [
        [_directive_scroll_lock]
      ]) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["data-dialog-box-id"]);
}
const BcDialogBox = /* @__PURE__ */ _export_sfc(_sfc_main$16, [["render", _sfc_render$14]]);
BcDialogBox.install = (Vue) => {
  Vue.component(BcDialogBox.name, BcDialogBox);
};
const _sfc_main$15 = {
  name: "BcDivider",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("divider", ["select-none"])
    };
  }
};
function _sfc_render$13(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("hr", {
    class: normalizeClass($data.baseCss)
  }, null, 2);
}
const BcDivider = /* @__PURE__ */ _export_sfc(_sfc_main$15, [["render", _sfc_render$13]]);
BcDivider.install = (Vue) => {
  Vue.component(BcDivider.name, BcDivider);
};
const DIALOG_BELOW = 576;
const DEFAULT_LABELS$i = {
  dropdown: "Select an option"
};
const _sfc_main$14 = {
  name: "BcDropdown",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-dropdown-${this.uuid()}`,
      hidden: true,
      // the header's width, measured when the list opens
      panelWidth: null,
      // a touch/pen press on the header: whether the list was open when it started (null: no such press)
      touchPressOpen: null,
      search: "",
      // the keyboard's active item (an index into filtered), -1 for none
      activeIndex: -1,
      // type-ahead: the letters typed in a row
      typed: "",
      itemHeight: 30.81,
      cellPadding: "p-1",
      baseCss: this.componentBaseCss("dropdown")
    };
  },
  emits: [
    "update:value"
  ],
  props: {
    block: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    errorCssClass: {
      type: String,
      default: "bc-dropdown-error"
    },
    expanded: {
      type: Boolean,
      default: false
    },
    fuzzySearch: {
      type: Boolean,
      default: false
    },
    headerItems: {
      type: Number,
      default: 10
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    iconCollapse: {
      type: String,
      default: "chevron-up"
    },
    iconExpand: {
      type: String,
      default: "chevron-down"
    },
    iconMultipleChecked: {
      type: String,
      default: "checkbox-marked-outline"
    },
    iconMultipleUnchecked: {
      type: String,
      default: "checkbox-blank-outline"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconSearchable: {
      type: String,
      default: "magnify"
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    itemsZIndex: {
      type: Number,
      default: 1100
    },
    label: {
      type: String
    },
    labelKey: {
      type: [
        String,
        Number
      ],
      default: "label"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    multiple: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "sm"
    },
    searchableNoResultsText: {
      type: String,
      default: "Nothing Found..."
    },
    searchable: {
      type: Boolean,
      default: false
    },
    searchableColor: {
      type: String,
      default: "caution"
    },
    searchableVariant: {
      type: String,
      default: "soft"
    },
    searchLabel: {
      type: String,
      default: "Filter Items..."
    },
    size: {
      type: String,
      default: "sm"
    },
    sort: {
      // disabled for now
      type: Object,
      default() {
        return {
          descending: false
        };
      }
    },
    title: {
      type: String
    },
    value: {
      type: Array,
      default() {
        return [];
      }
    },
    valueKey: {
      type: [
        String,
        Number
      ],
      default: "value"
    },
    visibleItems: {
      type: Number,
      default: 5
    },
    width: {
      type: String
    }
  },
  watch: {
    expanded() {
      if (this.expanded) {
        this.hidden = false;
      }
    },
    // (expanded lists are always open: their active item starts when they get the focus)
    hidden(value) {
      if (this.expanded) {
        return;
      }
      if (value) {
        const panel = this.$refs.panel?.getPanelElement?.();
        if (panel && panel.contains(document.activeElement)) {
          this.focusHeader();
        }
        this.activeIndex = -1;
      } else {
        this.activateInitial();
        if (this.searchable) {
          this.focusSearch();
        }
      }
    },
    activeIndex() {
      this.syncSearchAttributes();
    },
    // a new search: the first match becomes the active item
    search() {
      this.activeIndex = this.nextEnabledIndex(-1, 1);
      this.scrollToActive();
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$i,
        ...this.labels
      };
    },
    listId() {
      return `${this.id}-list`;
    },
    labelsCssClasses() {
      return ["px-1", "select-none", this.labelsUppercase ? "uppercase" : null, this.error ? this.errorCssClass : null];
    },
    header() {
      const header = this.items.filter((item) => this.value.includes(item[this.valueKey])).map((item) => {
        return item[this.labelKey];
      }).slice(0, this.headerItems).sort();
      return header.length ? header.join(", ") : this.label;
    },
    filtered() {
      const labelKey = this.labelKey;
      if (this.searchable) {
        const search = this.search.toLowerCase();
        const data = this.items.filter((item) => {
          if (item) {
            const text = item[labelKey].toString().toLowerCase();
            if (this.fuzzySearch ? text.indexOf(search) > -1 : text.substring(0, search.length) === search) {
              return item;
            }
          }
        });
        return data;
      } else {
        return this.items.map((item) => {
          return item;
        });
      }
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? "block" : ["align-middle", "inline-block"],
        this.disabled && !this.inert ? "disabled" : null,
        this.error ? this.errorCssClass : null,
        `text-${this.size}`,
        "select-none",
        "cursor-pointer",
        "bc-container"
      ];
    },
    // the items' container: a bc-card when expanded, otherwise a bc-popover anchored to the header controls
    panelBindings() {
      if (this.expanded) {
        return {
          borderWidth: 1
        };
      }
      return {
        visible: !this.hidden,
        // a data attribute, not the id: an id set on the component replaces the element's own
        anchor: `[data-dropdown="${this.id}"] .${this.baseCss}-header-controls`,
        trigger: "manual",
        placement: "bottom-start",
        offset: 4,
        // as wide as the header: the list's content (search field, long labels) would widen the panel
        width: this.panelWidth,
        matchAnchorWidth: true,
        dialogBelow: DIALOG_BELOW,
        roundness: this.roundness,
        zIndex: this.itemsZIndex,
        disabled: this.disabled || this.inert
      };
    },
    panelCssClasses() {
      return [
        `${this.baseCss}-dropdown`,
        // the popover is teleported out of .bc-dropdown: its styles hang on this class
        `${this.baseCss}-panel`,
        this.error ? this.errorCssClass : null,
        `text-${this.size}`,
        // the popover gets its width from the header (match-anchor-width)
        this.expanded ? "w-full" : null
      ];
    }
  },
  mounted() {
    if (this.expanded) {
      this.hidden = false;
    }
    this.$emitter.on("bc-dropdown-hide", this.onHideEvent);
  },
  beforeUnmount() {
    this.$emitter.off("bc-dropdown-hide", this.onHideEvent);
    clearTimeout(this.typedTimeout);
  },
  methods: {
    toggleDropdown() {
      const emitter = this.$emitter;
      if (this.hidden) {
        const controls = this.$refs.dropdown?.querySelector(`.${this.baseCss}-header-controls`);
        this.panelWidth = controls ? `${controls.getBoundingClientRect().width}px` : null;
      }
      this.hidden = !this.hidden;
      if (emitter) {
        emitter.emit("bc-tooltip:hide");
      }
    },
    // primary button only (a right click shouldn't toggle the list); touch and pen toggle on the click
    onHeaderPointerDown($event) {
      this.touchPressOpen = null;
      if ($event.button !== 0) {
        return;
      }
      if ($event.pointerType === "mouse") {
        this.toggleDropdown();
        return;
      }
      this.touchPressOpen = !this.hidden;
    },
    // the click ending a touch press; the press may already have closed an open list (a press on the label is an
    // outside click to the popover), which then stays closed
    onHeaderClick() {
      const wasOpen = this.touchPressOpen;
      this.touchPressOpen = null;
      if (wasOpen !== null && wasOpen === !this.hidden) {
        this.toggleDropdown();
      }
    },
    sortItems(key, descending = false) {
      return function(a, b) {
        if (a[key].toString().toLowerCase() > b[key].toString().toLowerCase()) {
          return descending ? -1 : 1;
        }
        if (a[key].toString().toLowerCase() < b[key].toString().toLowerCase()) {
          return descending ? 1 : -1;
        }
        return 0;
      };
    },
    // a click or Enter/Space: multiple toggles the item and stays open, single selects it and closes
    toggleItem($event, item) {
      if (!item || item.disabled) {
        return;
      }
      const id = item[this.valueKey];
      if (this.multiple) {
        $event?.stopPropagation();
        const value = this.value.includes(id) ? this.value.filter((valueId) => valueId !== id) : [...this.value, id];
        this.$emit("update:value", value.sort());
        return;
      }
      if (!this.expanded) {
        this.hidden = true;
      }
      if (this.value[0] !== id) {
        this.$emit("update:value", [id]);
      }
    },
    optionId(index) {
      return `${this.id}-option-${index}`;
    },
    // the next enabled item from index in direction (1 or -1); stays put at the ends
    nextEnabledIndex(index, direction) {
      const items = this.filtered;
      for (let i = index + direction; i >= 0 && i < items.length; i += direction) {
        if (!items[i]?.disabled) {
          return i;
        }
      }
      return index >= 0 && index < items.length ? index : -1;
    },
    // on opening (or focusing an expanded list): the first selected item, else the first enabled one
    activateInitial() {
      const selected = this.filtered.findIndex((item) => this.value.includes(item[this.valueKey]) && !item.disabled);
      this.activeIndex = selected > -1 ? selected : this.nextEnabledIndex(-1, 1);
      this.$nextTick(this.scrollToActive);
    },
    setActive(index) {
      if (index > -1) {
        this.activeIndex = index;
        this.scrollToActive();
      }
    },
    // keeps the active item inside the scroller (virtualized: only its scrollTop can be set)
    scrollToActive() {
      const scroller = this.$refs.scroller?.$el;
      const index = this.activeIndex;
      if (!scroller || index < 0) {
        return;
      }
      const top = index * this.itemHeight;
      const bottom = top + this.itemHeight;
      if (top < scroller.scrollTop) {
        scroller.scrollTop = top;
      } else if (bottom > scroller.scrollTop + scroller.clientHeight) {
        scroller.scrollTop = bottom - scroller.clientHeight;
      }
    },
    focusHeader() {
      this.$refs.dropdown?.querySelector(`.${this.baseCss}-header-controls`)?.focus({ preventScroll: true });
    },
    // the list is rendered a few ticks after opening (deferred teleport) and stays invisible, so unfocusable, until the
    // popover has placed it: retries until the search field has the focus
    focusSearch(attempts = 15) {
      if (this.hidden) {
        return;
      }
      const input = this.$refs.search?.$refs?.input;
      if (input) {
        this.syncSearchAttributes();
        input.focus({ preventScroll: true });
      }
      if ((!input || document.activeElement !== input) && attempts > 0) {
        setTimeout(() => this.focusSearch(attempts - 1), 30);
      }
    },
    // the text field doesn't pass attributes to its input: the search field's combobox attributes are set here
    syncSearchAttributes() {
      const input = this.$refs.search?.$refs?.input;
      if (!input) {
        return;
      }
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-autocomplete", "list");
      input.setAttribute("aria-expanded", "true");
      input.setAttribute("aria-controls", this.listId);
      if (this.activeIndex > -1) {
        input.setAttribute("aria-activedescendant", this.optionId(this.activeIndex));
      } else {
        input.removeAttribute("aria-activedescendant");
      }
    },
    // source: 'header' (the closed or open dropdown's field), 'search' (the search field) or 'list' (an expanded list)
    onKeyDown($event, source) {
      const key = $event.key;
      const open = this.expanded || !this.hidden;
      if (!open) {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
          $event.preventDefault();
          this.toggleDropdown();
        } else if (this.isTypeAhead($event)) {
          $event.preventDefault();
          this.toggleDropdown();
          if (this.searchable) {
            this.search = key;
          } else {
            this.$nextTick(() => this.typeAhead(key));
          }
        }
        return;
      }
      const page = Math.max(this.visibleItems - 1, 1);
      const inSearch = source === "search";
      switch (key) {
        case "ArrowDown":
          $event.preventDefault();
          this.setActive(this.nextEnabledIndex(this.activeIndex, 1));
          break;
        case "ArrowUp":
          $event.preventDefault();
          this.setActive(this.nextEnabledIndex(this.activeIndex, -1));
          break;
        case "PageDown":
          $event.preventDefault();
          this.setActive(this.nextEnabledIndex(Math.min(this.activeIndex + page, this.filtered.length) - 1, 1));
          break;
        case "PageUp":
          $event.preventDefault();
          this.setActive(this.nextEnabledIndex(Math.max(this.activeIndex - page, 0) + 1, -1));
          break;
        case "Home":
        case "End":
          if (!inSearch) {
            $event.preventDefault();
            this.setActive(key === "Home" ? this.nextEnabledIndex(-1, 1) : this.nextEnabledIndex(this.filtered.length, -1));
          }
          break;
        case "Enter":
          $event.preventDefault();
          this.toggleItem(null, this.filtered[this.activeIndex]);
          break;
        case " ":
          if (!inSearch) {
            $event.preventDefault();
            this.toggleItem(null, this.filtered[this.activeIndex]);
          }
          break;
        case "Tab":
          if (!this.expanded) {
            this.hidden = true;
          }
          break;
        default:
          if (!inSearch && this.isTypeAhead($event)) {
            this.typeAhead(key);
          }
      }
    },
    isTypeAhead($event) {
      return $event.key.length === 1 && $event.key !== " " && !$event.ctrlKey && !$event.metaKey && !$event.altKey;
    },
    // jumps to the first item starting with the letters typed within half a second; one letter repeated cycles
    typeAhead(key) {
      clearTimeout(this.typedTimeout);
      this.typedTimeout = setTimeout(() => {
        this.typed = "";
      }, 500);
      this.typed += key.toLowerCase();
      const typed = this.typed;
      const repeated = typed.split("").every((letter) => letter === typed[0]);
      const text = repeated ? typed[0] : typed;
      const items = this.filtered;
      const count = items.length;
      const start = repeated || this.activeIndex < 0 ? this.activeIndex + 1 : this.activeIndex;
      for (let i = 0; i < count; i++) {
        const index = (start + i + count) % count;
        const item = items[index];
        if (!item.disabled && String(item[this.labelKey]).toLowerCase().startsWith(text)) {
          this.setActive(index);
          return;
        }
      }
    },
    // closes the list unless the event happened in the dropdown or in its (teleported) list
    onHideEvent($event) {
      const target = $event?.target;
      const el = this.$refs.dropdown;
      const panel = this.$refs.panel;
      if (this.expanded || !target || el && el.contains(target) || panel?.containsElement && panel.containsElement(target)) {
        return;
      }
      this.hidden = true;
    }
  }
};
const _hoisted_1$t = ["data-dropdown", "inert"];
const _hoisted_2$f = {
  class: /* @__PURE__ */ normalizeClass(["text-center"])
};
function _sfc_render$12(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_card_text = resolveComponent("bc-card-text");
  const _component_bc_alert = resolveComponent("bc-alert");
  const _component_recycle_scroller = resolveComponent("recycle-scroller");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  return openBlock(), createElementBlock("div", {
    ref: "dropdown",
    "data-dropdown": $data.id,
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert,
    style: normalizeStyle({ width: $props.width })
  }, [
    _ctx.$slots["top"] ? (openBlock(), createBlock(_component_bc_container, { key: 0 }, {
      default: withCtx(() => [
        renderSlot(_ctx.$slots, "top")
      ]),
      _: 3
    })) : createCommentVNode("", true),
    createVNode(_component_bc_container, {
      class: normalizeClass([$props.expanded ? null : "relative"])
    }, {
      default: withCtx(() => [
        !$props.expanded ? (openBlock(), createBlock(_component_bc_container, {
          key: 0,
          onPointerdown: $options.onHeaderPointerDown,
          onClick: $options.onHeaderClick,
          class: normalizeClass([`${$data.baseCss}-header`, "overflow-hidden"])
        }, {
          default: withCtx(() => [
            $props.label ? (openBlock(), createBlock(_component_bc_text_field_label, {
              key: 0,
              text: $props.label,
              class: normalizeClass([`${$data.baseCss}-hint`, "mb-1", "text-left", $options.labelsCssClasses])
            }, null, 8, ["text", "class"])) : createCommentVNode("", true),
            createVNode(_component_bc_container, {
              role: "combobox",
              "aria-haspopup": "listbox",
              tabindex: $props.disabled || $props.inert ? null : 0,
              title: $props.title,
              "aria-label": $props.label || $props.title || $options.currentLabels.dropdown,
              "aria-expanded": $data.hidden ? "false" : "true",
              "aria-controls": $options.listId,
              "aria-activedescendant": !$data.hidden && $data.activeIndex > -1 ? $options.optionId($data.activeIndex) : null,
              class: normalizeClass([`${$data.baseCss}-header-controls`, `border-round-${this.roundness}`, "outline-none"]),
              onKeydown: _cache[0] || (_cache[0] = ($event) => $options.onKeyDown($event, "header"))
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_table_layout, {
                  "y-align": "middle",
                  "equal-cells": ""
                }, {
                  default: withCtx(() => [
                    createVNode(_component_bc_table_layout_row, null, {
                      default: withCtx(() => [
                        $props.icon ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                          key: 0,
                          class: normalizeClass([$data.cellPadding, `${$data.baseCss}-icon-cell`]),
                          "x-align": "center"
                        }, {
                          default: withCtx(() => [
                            createVNode(_component_bc_icon, {
                              name: $props.icon,
                              provider: $props.iconProvider
                            }, null, 8, ["name", "provider"])
                          ]),
                          _: 1
                        }, 8, ["class"])) : createCommentVNode("", true),
                        createVNode(_component_bc_table_layout_cell, {
                          class: normalizeClass([$data.cellPadding]),
                          "x-align": "left"
                        }, {
                          default: withCtx(() => [
                            createVNode(_component_bc_container, {
                              textContent: toDisplayString($options.header),
                              class: normalizeClass(["truncate", $props.icon ? null : "pl-1", $props.value.length ? null : "opacity-50"])
                            }, null, 8, ["textContent", "class"])
                          ]),
                          _: 1
                        }, 8, ["class"]),
                        createVNode(_component_bc_table_layout_cell, {
                          class: normalizeClass([$data.cellPadding, `${$data.baseCss}-icon-cell`]),
                          "x-align": "center"
                        }, {
                          default: withCtx(() => [
                            createVNode(_component_bc_icon, {
                              name: $data.hidden ? $props.iconExpand : $props.iconCollapse,
                              provider: $props.iconProvider
                            }, null, 8, ["name", "provider"])
                          ]),
                          _: 1
                        }, 8, ["class"])
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }, 8, ["tabindex", "title", "aria-label", "aria-expanded", "aria-controls", "aria-activedescendant", "class"]),
            $props.hint ? (openBlock(), createBlock(_component_bc_text_field_label, {
              key: 1,
              text: $props.hint,
              class: normalizeClass([`${$data.baseCss}-hint`, "mt-1", "text-right", $options.labelsCssClasses])
            }, null, 8, ["text", "class"])) : createCommentVNode("", true)
          ]),
          _: 1
        }, 8, ["onPointerdown", "onClick", "class"])) : createCommentVNode("", true),
        (openBlock(), createBlock(resolveDynamicComponent($props.expanded ? "bc-card" : "bc-popover"), mergeProps({ ref: "panel" }, $options.panelBindings, {
          class: $options.panelCssClasses,
          "onUpdate:visible": _cache[5] || (_cache[5] = ($event) => $data.hidden = !$event)
        }), {
          default: withCtx(() => [
            $props.searchable ? (openBlock(), createBlock(_component_bc_card_text, {
              key: 0,
              "font-size": $props.size
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_text_field, {
                  ref: "search",
                  value: $data.search,
                  "onUpdate:value": _cache[1] || (_cache[1] = ($event) => $data.search = $event),
                  size: $props.size,
                  placeholder: $props.searchLabel,
                  "icon-left": $props.iconSearchable,
                  "icon-provider": $props.iconProvider,
                  onKeydown: _cache[2] || (_cache[2] = ($event) => $options.onKeyDown($event, "search"))
                }, null, 8, ["value", "size", "placeholder", "icon-left", "icon-provider"])
              ]),
              _: 1
            }, 8, ["font-size"])) : createCommentVNode("", true),
            createVNode(_component_bc_card_text, {
              "font-size": $props.size,
              tabindex: $props.expanded && !$props.disabled && !$props.inert ? 0 : null,
              "aria-activedescendant": $props.expanded && $data.activeIndex > -1 ? $options.optionId($data.activeIndex) : null,
              class: normalizeClass([$props.expanded ? [`${$data.baseCss}-list-focus`, "outline-none"] : null]),
              onKeydown: _cache[3] || (_cache[3] = ($event) => $props.expanded && $options.onKeyDown($event, "list")),
              onFocus: _cache[4] || (_cache[4] = ($event) => $props.expanded && $data.activeIndex < 0 && $options.activateInitial())
            }, {
              default: withCtx(() => [
                $props.searchable ? (openBlock(), createBlock(_component_bc_alert, {
                  key: 0,
                  roundness: $props.roundness,
                  visible: !$options.filtered.length,
                  dismissible: false,
                  color: $props.searchableColor,
                  variant: $props.searchableVariant
                }, {
                  default: withCtx(() => [
                    createElementVNode("div", _hoisted_2$f, toDisplayString($props.searchableNoResultsText), 1)
                  ]),
                  _: 1
                }, 8, ["roundness", "visible", "color", "variant"])) : createCommentVNode("", true),
                $options.filtered.length ? (openBlock(), createBlock(_component_recycle_scroller, {
                  key: 1,
                  ref: "scroller",
                  role: "listbox",
                  id: $options.listId,
                  "aria-multiselectable": $props.multiple ? "true" : null,
                  "key-field": $props.valueKey,
                  style: normalizeStyle({ height: $data.itemHeight * $props.visibleItems + "px", "--bc-dropdown-list-height": $data.itemHeight * $options.filtered.length + "px" }),
                  items: $options.filtered,
                  "item-size": $data.itemHeight,
                  class: normalizeClass(["bc-list"])
                }, {
                  default: withCtx(({ item, index }) => [
                    createVNode(_component_bc_table_layout, {
                      role: "option",
                      "equal-cells": "",
                      "y-align": "middle",
                      id: $options.optionId(index),
                      "aria-selected": $props.value.includes(item[$props.valueKey]) ? "true" : "false",
                      "aria-disabled": item.disabled ? "true" : null,
                      class: normalizeClass(["cursor-pointer", "transition-all", "transition-duration-200", `${$data.baseCss}-dropdown-item`, $props.value.includes(item[$props.valueKey]) ? `${$data.baseCss}-dropdown-item-selected` : null, index === $data.activeIndex ? `${$data.baseCss}-dropdown-item-active` : null, item.disabled ? "disabled" : null]),
                      onClick: ($event) => $options.toggleItem($event, item),
                      onMousemove: ($event) => $data.activeIndex = index
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_bc_table_layout_row, null, {
                          default: withCtx(() => [
                            $props.multiple ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                              key: 0,
                              class: normalizeClass([$data.cellPadding, `${$data.baseCss}-icon-cell`]),
                              "x-align": "center"
                            }, {
                              default: withCtx(() => [
                                createVNode(_component_bc_icon, {
                                  name: $props.value.includes(item[$props.valueKey]) ? $props.iconMultipleChecked : $props.iconMultipleUnchecked,
                                  provider: $props.iconProvider
                                }, null, 8, ["name", "provider"])
                              ]),
                              _: 2
                            }, 1032, ["class"])) : createCommentVNode("", true),
                            createVNode(_component_bc_table_layout_cell, {
                              class: normalizeClass([$data.cellPadding]),
                              "x-align": "left"
                            }, {
                              default: withCtx(() => [
                                createVNode(_component_bc_container, {
                                  class: normalizeClass(["truncate"]),
                                  textContent: toDisplayString(item[$props.labelKey])
                                }, null, 8, ["textContent"])
                              ]),
                              _: 2
                            }, 1032, ["class"])
                          ]),
                          _: 2
                        }, 1024)
                      ]),
                      _: 2
                    }, 1032, ["id", "aria-selected", "aria-disabled", "class", "onClick", "onMousemove"])
                  ]),
                  _: 1
                }, 8, ["id", "aria-multiselectable", "key-field", "style", "items", "item-size"])) : createCommentVNode("", true)
              ]),
              _: 1
            }, 8, ["font-size", "tabindex", "aria-activedescendant", "class"])
          ]),
          _: 1
        }, 16, ["class"])),
        createVNode(_component_bc_reactive_style, null, {
          default: withCtx(() => [
            createTextVNode(" .bc-dropdown .bc-dropdown-dropdown-item, .bc-dropdown-panel .bc-dropdown-dropdown-item { min-height: " + toDisplayString($data.itemHeight) + "px; } ", 1)
          ]),
          _: 1
        })
      ]),
      _: 1
    }, 8, ["class"]),
    _ctx.$slots["bottom"] ? (openBlock(), createBlock(_component_bc_container, { key: 1 }, {
      default: withCtx(() => [
        renderSlot(_ctx.$slots, "bottom")
      ]),
      _: 3
    })) : createCommentVNode("", true)
  ], 14, _hoisted_1$t);
}
const BcDropdown = /* @__PURE__ */ _export_sfc(_sfc_main$14, [["render", _sfc_render$12]]);
BcDropdown.install = (Vue) => {
  Vue.component(BcDropdown.name, BcDropdown);
};
const _sfc_main$13 = {
  name: "BcEmpty",
  mixins: [
    methods
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.grayscale ? "grayscale" : null,
        this.makeFontSize(this.iconSize),
        this.makeOpacity(this.opacity),
        "text-center",
        "select-none"
      ];
    }
  },
  data() {
    return {
      baseCss: this.componentBaseCss("empty")
    };
  },
  props: {
    divider: {
      type: Boolean,
      default: true
    },
    fontWeight: {
      type: String,
      default: "normal"
    },
    grayscale: {
      type: Boolean,
      default: true
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconSize: {
      type: String,
      default: "2xl"
    },
    opacity: {
      type: Number,
      default: 50
    },
    subTitle: {
      type: String
    },
    subTitleFontSize: {
      type: String,
      default: "md"
    },
    title: {
      type: String
    },
    titleFontSize: {
      type: String,
      default: "xl"
    }
  }
};
function _sfc_render$11(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_heading = resolveComponent("bc-heading");
  const _component_bc_divider = resolveComponent("bc-divider");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $props.icon ? (openBlock(), createBlock(_component_bc_icon, {
        key: 0,
        name: $props.icon,
        provider: $props.iconProvider,
        class: normalizeClass(["mb-1"])
      }, null, 8, ["name", "provider"])) : createCommentVNode("", true),
      $props.title ? (openBlock(), createBlock(_component_bc_heading, {
        key: 1,
        "font-size": $props.titleFontSize,
        "font-weight": $props.fontWeight,
        divider: false
      }, {
        default: withCtx(() => [
          createTextVNode(toDisplayString($props.title), 1)
        ]),
        _: 1
      }, 8, ["font-size", "font-weight"])) : createCommentVNode("", true),
      $props.divider ? (openBlock(), createBlock(_component_bc_divider, {
        key: 2,
        class: normalizeClass(["my-1"])
      })) : createCommentVNode("", true),
      $props.subTitle ? (openBlock(), createBlock(_component_bc_heading, {
        key: 3,
        "font-size": $props.subTitleFontSize,
        "font-weight": $props.fontWeight,
        divider: false
      }, {
        default: withCtx(() => [
          createTextVNode(toDisplayString($props.subTitle), 1)
        ]),
        _: 1
      }, 8, ["font-size", "font-weight"])) : createCommentVNode("", true),
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const ComponentTemplate$2 = /* @__PURE__ */ _export_sfc(_sfc_main$13, [["render", _sfc_render$11]]);
ComponentTemplate$2.install = (Vue) => {
  Vue.component(ComponentTemplate$2.name, ComponentTemplate$2);
};
const _sfc_main$12 = {
  name: "BcFlag",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("flag")
    };
  },
  computed: {
    componentStyle() {
      return {
        width: this.width,
        aspectRatio: this.square ? "1/1" : "4/3"
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.square ? "fis" : null,
        this.block ? null : "align-middle",
        this.makeElevation(this.elevation),
        `fi-${this.code.toLowerCase()}`,
        "select-none",
        "fi"
      ];
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    code: {
      type: String,
      required: true
    },
    elevation: {
      type: String,
      default: "sm"
    },
    href: {
      type: String
    },
    square: {
      type: Boolean,
      default: false
    },
    tag: {
      type: String,
      default: "span"
    },
    to: {
      type: String
    },
    width: {
      type: String,
      default: "100%"
    }
  }
};
function _sfc_render$10(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: $props.tag,
    to: $props.to,
    href: $props.href,
    display: $props.block ? "block" : "inline-block",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, null, 8, ["tag", "to", "href", "display", "class", "style"]);
}
const BcFlag = /* @__PURE__ */ _export_sfc(_sfc_main$12, [["render", _sfc_render$10]]);
BcFlag.install = (Vue) => {
  Vue.component(BcFlag.name, BcFlag);
};
const _sfc_main$11 = {
  name: "BcGrid",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("grid")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.wrap ? "flex-wrap" : "flex-nowrap",
        "grid",
        this.noGutter ? "grid-nogutter" : null,
        "flex"
      ];
    }
  },
  props: {
    noGutter: {
      type: Boolean,
      default: true
    },
    wrap: {
      type: Boolean,
      default: true
    }
  }
};
function _sfc_render$$(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses)
  }, [
    renderSlot(_ctx.$slots, "default")
  ], 2);
}
const BcGrid = /* @__PURE__ */ _export_sfc(_sfc_main$11, [["render", _sfc_render$$]]);
BcGrid.install = (Vue) => {
  Vue.component(BcGrid.name, BcGrid);
};
const _sfc_main$10 = {
  name: "BcGridCol",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("grid-col")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.fixed ? "col-fixed" : null,
        this.responsiveColumns,
        `${this.span ? "col-" + this.span : "col"}`,
        `col-offset-${this.offset}`,
        "bc-container"
      ];
    },
    style() {
      return {
        width: this.width
      };
    },
    responsiveColumns() {
      const swatches = ["xs", "sm", "md", "lg", "xl"];
      const columns = [];
      swatches.forEach((swatch) => {
        const value = this[swatch];
        if (value) {
          columns.push(`${swatch}:col${value ? "-" + value : ""}`);
        }
      });
      return columns;
    }
  },
  props: {
    fixed: {
      type: Boolean,
      default: false
    },
    offset: {
      type: Number,
      default: 0,
      validator: (value) => {
        return value >= 0 && value <= 12;
      }
    },
    span: {
      type: [
        String,
        Number
      ],
      validator: (value) => {
        return value >= 0 && value <= 12;
      }
    },
    width: {
      type: String
    },
    xs: {
      type: Number
    },
    sm: {
      type: Number
    },
    md: {
      type: Number
    },
    lg: {
      type: Number
    },
    xl: {
      type: Number
    }
  }
};
function _sfc_render$_(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.style)
  }, [
    renderSlot(_ctx.$slots, "default")
  ], 6);
}
const ComponentTemplate$1 = /* @__PURE__ */ _export_sfc(_sfc_main$10, [["render", _sfc_render$_]]);
ComponentTemplate$1.install = (Vue) => {
  Vue.component(ComponentTemplate$1.name, ComponentTemplate$1);
};
const _sfc_main$$ = {
  name: "BcHeading",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("bc-heading")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.margin
      ];
    }
  },
  props: {
    dividerMargin: {
      type: Array,
      default() {
        return [];
      }
    },
    tag: {
      type: String,
      default: "div"
    },
    fontSize: {
      type: String,
      default: "sm"
    },
    fontWeight: {
      type: String,
      default: "semibold"
    },
    divider: {
      type: Boolean,
      default: true
    },
    padding: {
      type: Array,
      default() {
        return [];
      }
    },
    margin: {
      type: Array,
      default() {
        return [];
      }
    },
    truncate: {
      type: Boolean,
      default: true
    },
    to: {
      type: String
    },
    href: {
      type: String
    }
  }
};
function _sfc_render$Z(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_divider = resolveComponent("bc-divider");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      (openBlock(), createBlock(resolveDynamicComponent($props.tag), {
        to: $props.to,
        href: $props.href,
        class: normalizeClass([`text-${$props.fontSize}`, "block", `font-${$props.fontWeight}`, $props.padding, $props.truncate ? "truncate" : null])
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "default")
        ]),
        _: 3
      }, 8, ["to", "href", "class"])),
      $props.divider ? (openBlock(), createBlock(_component_bc_divider, {
        key: 0,
        class: normalizeClass($props.dividerMargin)
      }, null, 8, ["class"])) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcHeading = /* @__PURE__ */ _export_sfc(_sfc_main$$, [["render", _sfc_render$Z]]);
BcHeading.install = (Vue) => {
  Vue.component(BcHeading.name, BcHeading);
};
const _sfc_main$_ = {
  name: "BcIcon",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("icon")
    };
  },
  computed: {
    componentCssClasses() {
      const provider = this.provider;
      return [
        this.baseCss,
        provider,
        `${provider}-${this.name}`,
        "select-none",
        "line-height-1",
        "align-middle",
        "inline-block",
        "outline-none"
      ];
    },
    style() {
      const size = this.size;
      return {
        fontSize: `${size}em`
      };
    }
  },
  props: {
    name: {
      type: String,
      default: "home"
    },
    provider: {
      type: String,
      default: "mdi"
    },
    size: {
      type: [
        Number,
        String
      ],
      default: 1.5
    },
    tag: {
      type: String,
      default: "i"
    }
  },
  methods: {
    // $attrs isn't reactive, so this is a method, called on every render
    isDecorative() {
      const attrs = this.$attrs;
      return !["role", "aria-label", "aria-labelledby", "href", "to", "tabindex"].some((name) => attrs[name] != null) && !["a", "button"].includes(this.tag);
    }
  }
};
function _sfc_render$Y(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createBlock(resolveDynamicComponent($props.tag), {
    "aria-hidden": $options.isDecorative() ? "true" : null,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.style)
  }, null, 8, ["aria-hidden", "class", "style"]);
}
const BcIcon = /* @__PURE__ */ _export_sfc(_sfc_main$_, [["render", _sfc_render$Y]]);
BcIcon.install = (Vue) => {
  Vue.component(BcIcon.name, BcIcon);
};
const _sfc_main$Z = {
  name: "BcKbd",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("kbd")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.padding,
        this.makeFontSize(this.size),
        this.makeUiColorVariant(this.color, this.variant),
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        this.makeFontWeight(this.fontWeight),
        "kbd",
        "select-none",
        "justify-content-center",
        "align-items-center"
      ];
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    display: {
      type: String,
      default: "flex"
    },
    elevation: {
      type: String,
      default: "none"
    },
    fontWeight: {
      type: String,
      default: "normal"
    },
    padding: {
      type: Array,
      default() {
        return [
          "p-1"
        ];
      }
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "sm"
    },
    value: {
      type: [
        String,
        Number
      ],
      required: true
    },
    variant: {
      type: String,
      default: "outline"
    }
  }
};
function _sfc_render$X(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _directive_aspect_ratio = resolveDirective("aspect-ratio");
  return withDirectives((openBlock(), createBlock(_component_bc_container, {
    display: $props.display,
    tag: "kbd",
    class: normalizeClass($options.componentCssClasses),
    textContent: toDisplayString($props.value)
  }, null, 8, ["display", "class", "textContent"])), [
    [_directive_aspect_ratio, 1 / 1]
  ]);
}
const BcKbd = /* @__PURE__ */ _export_sfc(_sfc_main$Z, [["render", _sfc_render$X]]);
BcKbd.install = (Vue) => {
  Vue.component(BcKbd.name, BcKbd);
};
const DEFAULT_LABELS$h = {
  knob: "Knob"
};
const VIEW_SIZE = 100;
const CENTER = VIEW_SIZE / 2;
const TICK_SPACE = 7;
const TICK_LENGTH = 4;
const DRAG_DISTANCE = 200;
const FINE_FACTOR = 10;
const PAGE_STEPS = 10;
function polar(radius, angle) {
  const radians = (angle - 90) * Math.PI / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians)
  };
}
function round(value) {
  return Math.round(value * 1e3) / 1e3;
}
function arcPath(radius, from, to) {
  const start = polar(radius, from);
  const end = polar(radius, to);
  const largeArc = to - from > 180 ? 1 : 0;
  return `M ${round(start.x)} ${round(start.y)} A ${radius} ${radius} 0 ${largeArc} 1 ${round(end.x)} ${round(end.y)}`;
}
function decimals(number) {
  const text = String(number);
  return text.includes(".") ? text.split(".")[1].length : 0;
}
const _sfc_main$Y = {
  name: "BcKnob",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-knob-${this.uuid()}`,
      baseCss: this.componentBaseCss("knob"),
      VIEW_SIZE,
      currentValue: null,
      // the pointer drag: { pointerId, startValue, startY, lastY, value }
      drag: null
    };
  },
  emits: [
    "update:value",
    "change"
  ],
  watch: {
    value() {
      this.syncValue();
    },
    min() {
      this.syncValue();
    },
    max() {
      this.syncValue();
    },
    step() {
      this.syncValue();
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$h,
        ...this.labels
      };
    },
    // also data-no-swipe: bc-layout's swipe-sidebars leaves touches on a knob that can turn alone
    isInteractive() {
      return !this.disabled && !this.inert && !this.readonly;
    },
    // degrees of travel, kept just under a full circle so the arc's ends never meet
    sweep() {
      return Math.min(359.9, Math.max(1, this.angleRange));
    },
    // the arc is centered at the top: a 270 degree knob runs from -135 to 135
    startAngle() {
      return -this.sweep / 2;
    },
    ratio() {
      const range = this.max - this.min;
      return range > 0 ? (this.currentValue - this.min) / range : 0;
    },
    valueAngle() {
      return this.startAngle + this.ratio * this.sweep;
    },
    // how far the arc or the thumb, whichever is wider, reaches out from the arc's center line
    reach() {
      return Math.max(this.thickness / 2, this.thumbRadius);
    },
    radius() {
      return CENTER - this.reach - 1 - (this.showTicks ? TICK_SPACE : 0);
    },
    // the middle: the square inside the arc's inner edge; --bc-knob-inner (its share of the diameter) scales the value text
    centerStyle() {
      const inner = Math.max(0.2, (this.radius - this.reach - 1) / CENTER);
      return {
        inset: `${round((1 - inner / Math.SQRT2) * 50)}%`,
        "--bc-knob-inner": round(inner)
      };
    },
    trackPath() {
      return arcPath(this.radius, this.startAngle, this.startAngle + this.sweep);
    },
    valuePath() {
      return this.ratio > 0 ? arcPath(this.radius, this.startAngle, this.valueAngle) : null;
    },
    thumb() {
      return polar(this.radius, this.valueAngle);
    },
    thumbRadius() {
      return this.thickness / 2 + 2;
    },
    tickMarks() {
      const count = Math.max(1, parseInt(this.ticks, 10) || 1);
      const inner = this.radius + this.reach + 2;
      return Array.from({ length: count + 1 }, (_, index) => {
        const angle = this.startAngle + index / count * this.sweep;
        const from = polar(inner, angle);
        const to = polar(inner + TICK_LENGTH, angle);
        return {
          key: index,
          x1: round(from.x),
          y1: round(from.y),
          x2: round(to.x),
          y2: round(to.y),
          active: index / count <= this.ratio + 1e-9
        };
      });
    },
    valueText() {
      return this.formatValue(this.currentValue);
    },
    // the arc's colors from color and variant, as the time picker's clock (svg needs stroke/fill, not the bg-* classes);
    // only solid draws the arc in its background color: soft's is too pale, outline's and ghost's are the page's
    componentStyle() {
      const color = this.color;
      const variant = this.variant;
      const line = variant === "solid" ? "bg" : "text";
      return {
        "--bc-knob-fill-light": `var(--bg-${color}-${variant})`,
        "--bc-knob-fill-dark": `var(--bg-${color}-${variant}-dark)`,
        "--bc-knob-line-light": `var(--${line}-${color}-${variant})`,
        "--bc-knob-line-dark": `var(--${line}-${color}-${variant}-dark)`
      };
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        `${baseCss}-${this.size}`,
        this.disabled && !this.inert ? "disabled" : null,
        this.readonly ? `${baseCss}-readonly` : null,
        "inline-flex",
        "flex-column",
        "align-items-center",
        "vertical-align-middle"
      ];
    },
    dialCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-dial`,
        this.dragMode === "vertical" ? `${baseCss}-dial-vertical` : null,
        this.minMaxLabels ? `${baseCss}-dial-min-max` : null,
        this.drag ? `${baseCss}-dragging` : null,
        "relative",
        "outline-none"
      ];
    }
  },
  props: {
    angleRange: {
      type: Number,
      default: 270
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dragMode: {
      type: String,
      default: "circular"
    },
    hint: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    innerLabel: {
      type: Boolean,
      default: true
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    max: {
      type: Number,
      default: 100
    },
    min: {
      type: Number,
      default: 0
    },
    minMaxLabels: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    showTicks: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: "md"
    },
    step: {
      type: Number,
      default: 1
    },
    thickness: {
      type: Number,
      default: 8
    },
    ticks: {
      type: Number,
      default: 10
    },
    value: {
      type: Number
    },
    valueTemplate: {
      type: Function
    },
    variant: {
      type: String,
      default: "solid"
    },
    wheel: {
      type: Boolean,
      default: true
    }
  },
  created() {
    this.syncValue();
  },
  methods: {
    // the value prop, clamped and snapped to the steps; an absent value is min
    syncValue() {
      this.currentValue = this.normalize(this.value ?? this.min);
    },
    normalize(value) {
      const min = this.min;
      const max = Math.max(min, this.max);
      const step = this.step > 0 ? this.step : 1;
      const number = Number(value);
      if (!Number.isFinite(number)) {
        return min;
      }
      const snapped = min + Math.round((Math.min(max, Math.max(min, number)) - min) / step) * step;
      const places = Math.max(decimals(step), decimals(min));
      return Math.min(max, parseFloat(snapped.toFixed(places)));
    },
    formatValue(value) {
      return this.valueTemplate ? String(this.valueTemplate(value)) : String(value);
    },
    // sets a new value: emits update:value when it changed, and change too unless a drag is still running
    setValue(value, commit = true) {
      const next = this.normalize(value);
      if (next === this.currentValue) {
        return false;
      }
      this.currentValue = next;
      this.$emit("update:value", next);
      if (commit) {
        this.$emit("change", next);
      }
      return true;
    },
    // the pointer's angle around the center -> a value; in the gap below the arc it keeps the nearer end
    valueFromPointer($event) {
      const rect = this.$refs.dial.getBoundingClientRect();
      const x = $event.clientX - rect.left - rect.width / 2;
      const y = $event.clientY - rect.top - rect.height / 2;
      const angle = Math.atan2(x, -y) * 180 / Math.PI;
      let ratio = (angle - this.startAngle) / this.sweep;
      if (ratio < 0 || ratio > 1) {
        const atEnd = this.drag ? this.ratio >= 0.5 : angle > 0;
        ratio = atEnd ? 1 : 0;
      }
      return this.min + ratio * (this.max - this.min);
    },
    onPointerDown($event) {
      if (!this.isInteractive || $event.pointerType === "mouse" && $event.button !== 0) {
        return;
      }
      $event.preventDefault();
      this.focus();
      this.$refs.dial.setPointerCapture($event.pointerId);
      this.drag = {
        pointerId: $event.pointerId,
        startValue: this.currentValue,
        lastY: $event.clientY,
        value: this.currentValue
      };
      if (this.dragMode !== "vertical") {
        this.setValue(this.valueFromPointer($event), false);
      }
    },
    onPointerMove($event) {
      const drag = this.drag;
      if (!drag || drag.pointerId !== $event.pointerId) {
        return;
      }
      if (this.dragMode === "vertical") {
        const distance = DRAG_DISTANCE * ($event.shiftKey ? FINE_FACTOR : 1);
        drag.value = Math.min(this.max, Math.max(this.min, drag.value + (drag.lastY - $event.clientY) / distance * (this.max - this.min)));
        drag.lastY = $event.clientY;
        this.setValue(drag.value, false);
        return;
      }
      this.setValue(this.valueFromPointer($event), false);
    },
    onPointerUp($event) {
      const drag = this.drag;
      if (!drag || drag.pointerId !== $event.pointerId) {
        return;
      }
      this.drag = null;
      if (this.currentValue !== drag.startValue) {
        this.$emit("change", this.currentValue);
      }
    },
    // the WAI-ARIA slider keys: arrows by step, PageUp/PageDown by ten steps, Home/End to min/max
    onKeyDown($event) {
      if (!this.isInteractive) {
        return;
      }
      const step = this.step > 0 ? this.step : 1;
      const targets = {
        ArrowRight: this.currentValue + step,
        ArrowUp: this.currentValue + step,
        ArrowLeft: this.currentValue - step,
        ArrowDown: this.currentValue - step,
        PageUp: this.currentValue + step * PAGE_STEPS,
        PageDown: this.currentValue - step * PAGE_STEPS,
        Home: this.min,
        End: this.max
      };
      if (!($event.key in targets)) {
        return;
      }
      $event.preventDefault();
      this.setValue(targets[$event.key]);
    },
    // the wheel turns the knob while the pointer is on it; the page never scrolls meanwhile, also at min/max
    // (a knob that can't turn lets the page scroll)
    onWheel($event) {
      if (!this.wheel || !this.isInteractive || !$event.deltaY) {
        return;
      }
      $event.preventDefault();
      const step = this.step > 0 ? this.step : 1;
      this.setValue(this.currentValue + ($event.deltaY < 0 ? step : -step));
    },
    // min/max labels: under the arc's ends
    endLabelStyle(angle) {
      const point = polar(CENTER, angle);
      return {
        left: `${point.x}%`,
        top: `${point.y}%`
      };
    },
    focus() {
      this.$refs.dial?.focus({ preventScroll: true });
    }
  }
};
const _hoisted_1$s = ["tabindex", "aria-labelledby", "aria-label", "aria-describedby", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext", "aria-readonly", "aria-disabled", "data-no-swipe"];
const _hoisted_2$e = ["viewBox"];
const _hoisted_3$a = ["x1", "y1", "x2", "y2"];
const _hoisted_4$6 = ["d", "stroke-width"];
const _hoisted_5$4 = ["d", "stroke-width"];
const _hoisted_6$3 = ["cx", "cy", "r"];
const _hoisted_7$1 = ["textContent"];
const _hoisted_8$1 = ["textContent"];
const _hoisted_9 = ["textContent"];
const _hoisted_10 = ["name", "value"];
function _sfc_render$W(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    id: $data.id,
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      $props.label ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 0,
        id: `${$data.id}-label`,
        text: $props.label,
        class: normalizeClass([`${$data.baseCss}-label`, "text-center", "p-1", $props.labelsUppercase ? "uppercase" : null])
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true),
      createElementVNode("div", {
        ref: "dial",
        role: "slider",
        tabindex: $props.disabled || $props.inert ? null : 0,
        "aria-labelledby": $props.label ? `${$data.id}-label` : null,
        "aria-label": $props.label ? null : $options.currentLabels.knob,
        "aria-describedby": $props.hint ? `${$data.id}-hint` : null,
        "aria-valuemin": $props.min,
        "aria-valuemax": $props.max,
        "aria-valuenow": $data.currentValue,
        "aria-valuetext": $options.valueText,
        "aria-readonly": $props.readonly ? "true" : null,
        "aria-disabled": $props.disabled ? "true" : null,
        "data-no-swipe": $options.isInteractive ? "" : null,
        class: normalizeClass($options.dialCssClasses),
        onPointerdown: _cache[0] || (_cache[0] = (...args) => $options.onPointerDown && $options.onPointerDown(...args)),
        onPointermove: _cache[1] || (_cache[1] = (...args) => $options.onPointerMove && $options.onPointerMove(...args)),
        onPointerup: _cache[2] || (_cache[2] = (...args) => $options.onPointerUp && $options.onPointerUp(...args)),
        onPointercancel: _cache[3] || (_cache[3] = (...args) => $options.onPointerUp && $options.onPointerUp(...args)),
        onLostpointercapture: _cache[4] || (_cache[4] = (...args) => $options.onPointerUp && $options.onPointerUp(...args)),
        onKeydown: _cache[5] || (_cache[5] = (...args) => $options.onKeyDown && $options.onKeyDown(...args)),
        onWheel: _cache[6] || (_cache[6] = (...args) => $options.onWheel && $options.onWheel(...args))
      }, [
        (openBlock(), createElementBlock("svg", {
          viewBox: `0 0 ${$data.VIEW_SIZE} ${$data.VIEW_SIZE}`,
          "aria-hidden": "true",
          class: normalizeClass([`${$data.baseCss}-svg`, "block", "w-full", "h-full"])
        }, [
          $props.showTicks ? (openBlock(true), createElementBlock(Fragment, { key: 0 }, renderList($options.tickMarks, (tick) => {
            return openBlock(), createElementBlock("line", {
              key: tick.key,
              x1: tick.x1,
              y1: tick.y1,
              x2: tick.x2,
              y2: tick.y2,
              class: normalizeClass([`${$data.baseCss}-tick`, tick.active ? `${$data.baseCss}-tick-active` : null])
            }, null, 10, _hoisted_3$a);
          }), 128)) : createCommentVNode("", true),
          createElementVNode("path", {
            d: $options.trackPath,
            "stroke-width": $props.thickness,
            class: normalizeClass([`${$data.baseCss}-track`])
          }, null, 10, _hoisted_4$6),
          $options.valuePath ? (openBlock(), createElementBlock("path", {
            key: 1,
            d: $options.valuePath,
            "stroke-width": $props.thickness,
            class: normalizeClass([`${$data.baseCss}-value`])
          }, null, 10, _hoisted_5$4)) : createCommentVNode("", true),
          createElementVNode("circle", {
            cx: $options.thumb.x,
            cy: $options.thumb.y,
            r: $options.thumbRadius,
            class: normalizeClass([`${$data.baseCss}-thumb`])
          }, null, 10, _hoisted_6$3)
        ], 10, _hoisted_2$e)),
        $props.innerLabel || _ctx.$slots.default ? (openBlock(), createElementBlock("div", {
          key: 0,
          style: normalizeStyle($options.centerStyle),
          class: normalizeClass([`${$data.baseCss}-center`, "absolute", "flex", "align-items-center", "justify-content-center", "text-center", "pointer-events-none", "select-none"])
        }, [
          renderSlot(_ctx.$slots, "default", {
            value: $data.currentValue,
            text: $options.valueText
          }, () => [
            createElementVNode("span", {
              class: normalizeClass([`${$data.baseCss}-value-text`, "font-semibold"]),
              "aria-hidden": "true",
              textContent: toDisplayString($options.valueText)
            }, null, 10, _hoisted_7$1)
          ])
        ], 6)) : createCommentVNode("", true),
        $props.minMaxLabels ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
          createElementVNode("span", {
            class: normalizeClass([`${$data.baseCss}-min-max`, "absolute", "select-none"]),
            style: normalizeStyle($options.endLabelStyle($options.startAngle)),
            "aria-hidden": "true",
            textContent: toDisplayString($options.formatValue($props.min))
          }, null, 14, _hoisted_8$1),
          createElementVNode("span", {
            class: normalizeClass([`${$data.baseCss}-min-max`, "absolute", "select-none"]),
            style: normalizeStyle($options.endLabelStyle($options.startAngle + $options.sweep)),
            "aria-hidden": "true",
            textContent: toDisplayString($options.formatValue($props.max))
          }, null, 14, _hoisted_9)
        ], 64)) : createCommentVNode("", true)
      ], 42, _hoisted_1$s),
      $props.hint ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 1,
        id: `${$data.id}-hint`,
        text: $props.hint,
        class: normalizeClass([`${$data.baseCss}-hint`, "text-center", "p-1", $props.labelsUppercase ? "uppercase" : null])
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true),
      $props.name ? (openBlock(), createElementBlock("input", {
        key: 2,
        type: "hidden",
        name: $props.name,
        value: $data.currentValue
      }, null, 8, _hoisted_10)) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["id", "inert", "class", "style"]);
}
const BcKnob = /* @__PURE__ */ _export_sfc(_sfc_main$Y, [["render", _sfc_render$W]]);
BcKnob.install = (Vue) => {
  Vue.component(BcKnob.name, BcKnob);
};
const _sfc_main$X = {
  name: "BcKpi",
  mixins: [
    methods,
    cardProps$1
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("kpi")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        "overflow-hidden"
      ];
    },
    innerWrapperCssClasses() {
      return [
        this.padding,
        this.makeXAlign(this.xAlign),
        this.makeUiColorVariant(this.color, this.variant)
      ];
    },
    formattedValue() {
      if (typeof this.value !== "number") {
        return this.value;
      }
      return new Intl.NumberFormat(this.locale ?? void 0, {
        minimumFractionDigits: this.decimals ?? 0,
        maximumFractionDigits: this.decimals ?? 0
      }).format(this.value);
    },
    prefixedAndPostfixedValue() {
      return `${this.prefix || ""}${this.formattedValue}${this.postfix || ""}`;
    },
    valueCssClasses() {
      return [
        "truncate",
        this.valueMargin,
        this.makeFontSize(this.valueFontSize),
        this.makeFontWeight(this.valueFontWeight)
      ];
    },
    trendCssClasses() {
      return [
        "truncate",
        "px-1"
      ];
    },
    trendIcon() {
      const trend = this.trend;
      if (trend < 0) {
        return this.iconTrendDown;
      } else if (trend > 0) {
        return this.iconTrendUp;
      } else {
        return this.iconTrendFlat;
      }
    },
    trendIconColor() {
      const trend = this.trend;
      if (trend < 0) {
        return this.makeUiLightnessColor(this.iconTrendDownColor);
      } else if (trend > 0) {
        return this.makeUiLightnessColor(this.iconTrendUpColor);
      } else {
        return this.makeUiLightnessColor(this.iconTrendFlatColor);
      }
    }
  },
  props: {
    color: {
      type: String
    },
    comparisonLabel: {
      type: String
    },
    decimals: {
      type: Number,
      default: 2
    },
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    iconTrendUp: {
      type: String,
      default: "arrow-up-thick"
    },
    iconTrendUpColor: {
      type: String
    },
    iconTrendDown: {
      type: String,
      default: "arrow-down-thick"
    },
    iconTrendDownColor: {
      type: String
    },
    iconTrendFlat: {
      type: String,
      default: "minus-box"
    },
    iconTrendFlatColor: {
      type: String
    },
    label: {
      type: String,
      required: true
    },
    labelDivider: {
      type: Boolean,
      default: false
    },
    labelDividerMargin: {
      type: Array,
      default() {
        return [];
      }
    },
    labelFontSize: {
      type: String,
      default: "md"
    },
    labelFontWeight: {
      type: String,
      default: "normal"
    },
    labelIcon: {
      type: String
    },
    labelTruncate: {
      type: Boolean,
      default: true
    },
    locale: {
      type: String,
      default: "en-US"
    },
    padding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    },
    postfix: {
      type: String
    },
    prefix: {
      type: String
    },
    trend: {
      type: Number
    },
    trendFontSize: {
      type: String,
      default: "xs"
    },
    value: {
      type: [
        String,
        Number
      ],
      required: true
    },
    valueFontSize: {
      type: String,
      default: "xl"
    },
    valueFontWeight: {
      type: String,
      default: "semibold"
    },
    valueMargin: {
      type: Array,
      default() {
        return ["my-1"];
      }
    },
    variant: {
      type: String,
      default: "solid"
    },
    xAlign: {
      type: String,
      default: "left"
    }
  }
};
function _sfc_render$V(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_heading = resolveComponent("bc-heading");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_divider = resolveComponent("bc-divider");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_card_text = resolveComponent("bc-card-text");
  const _component_bc_card = resolveComponent("bc-card");
  return openBlock(), createBlock(_component_bc_card, {
    class: normalizeClass($options.componentCssClasses),
    "border-width": _ctx.borderWidth,
    roundness: _ctx.roundness,
    tag: _ctx.tag,
    to: _ctx.to,
    href: _ctx.href,
    elevation: _ctx.elevation
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_card_text, { padding: [] }, {
        default: withCtx(() => [
          createVNode(_component_bc_container, {
            class: normalizeClass($options.innerWrapperCssClasses)
          }, {
            default: withCtx(() => [
              $props.label ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createVNode(_component_bc_table_layout, {
                  "y-align": "middle",
                  class: normalizeClass([_ctx.makeFontSize($props.labelFontSize)])
                }, {
                  default: withCtx(() => [
                    createVNode(_component_bc_table_layout_row, null, {
                      default: withCtx(() => [
                        $props.labelIcon ? (openBlock(), createBlock(_component_bc_table_layout_cell, { key: 0 }, {
                          default: withCtx(() => [
                            createVNode(_component_bc_icon, {
                              provider: $props.iconsProvider,
                              name: $props.labelIcon
                            }, null, 8, ["provider", "name"])
                          ]),
                          _: 1
                        })) : createCommentVNode("", true),
                        createVNode(_component_bc_table_layout_cell, {
                          class: normalizeClass(["w-full", $props.labelIcon ? "pl-1" : null])
                        }, {
                          default: withCtx(() => [
                            $props.label ? (openBlock(), createBlock(_component_bc_heading, {
                              key: 0,
                              tag: "div",
                              divider: false,
                              "font-size": $props.labelFontSize,
                              "font-weight": $props.labelFontWeight,
                              truncate: $props.labelTruncate,
                              class: normalizeClass(["w-10"])
                            }, {
                              default: withCtx(() => [
                                createTextVNode(toDisplayString($props.label), 1)
                              ]),
                              _: 1
                            }, 8, ["font-size", "font-weight", "truncate"])) : createCommentVNode("", true)
                          ]),
                          _: 1
                        }, 8, ["class"])
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }, 8, ["class"]),
                $props.labelDivider ? (openBlock(), createBlock(_component_bc_divider, {
                  key: 0,
                  class: normalizeClass([$props.labelDividerMargin])
                }, null, 8, ["class"])) : createCommentVNode("", true)
              ], 64)) : createCommentVNode("", true),
              $props.value ? (openBlock(), createBlock(_component_bc_container, {
                key: 1,
                textContent: toDisplayString($options.prefixedAndPostfixedValue),
                class: normalizeClass($options.valueCssClasses)
              }, null, 8, ["textContent", "class"])) : createCommentVNode("", true),
              $props.trend !== void 0 ? (openBlock(), createBlock(_component_bc_container, { key: 2 }, {
                default: withCtx(() => [
                  createVNode(_component_bc_table_layout, {
                    "y-align": "middle",
                    class: normalizeClass([_ctx.makeFontSize($props.trendFontSize)])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_table_layout_row, null, {
                        default: withCtx(() => [
                          createVNode(_component_bc_table_layout_cell, {
                            class: normalizeClass([`${$data.baseCss}-trend-icon`]),
                            "x-align": "center"
                          }, {
                            default: withCtx(() => [
                              createVNode(_component_bc_icon, {
                                provider: $props.iconsProvider,
                                name: $options.trendIcon,
                                class: normalizeClass($options.trendIconColor)
                              }, null, 8, ["provider", "name", "class"])
                            ]),
                            _: 1
                          }, 8, ["class"]),
                          createVNode(_component_bc_table_layout_cell, {
                            class: normalizeClass($options.trendCssClasses)
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString($props.trend), 1)
                            ]),
                            _: 1
                          }, 8, ["class"]),
                          $props.comparisonLabel ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                            key: 0,
                            "full-width": ""
                          }, {
                            default: withCtx(() => [
                              createVNode(_component_bc_container, {
                                class: normalizeClass(["truncate", "w-8"]),
                                textContent: toDisplayString($props.comparisonLabel)
                              }, null, 8, ["textContent"])
                            ]),
                            _: 1
                          })) : createCommentVNode("", true)
                        ]),
                        _: 1
                      })
                    ]),
                    _: 1
                  }, 8, ["class"])
                ]),
                _: 1
              })) : createCommentVNode("", true)
            ]),
            _: 1
          }, 8, ["class"])
        ]),
        _: 1
      })
    ]),
    _: 1
  }, 8, ["class", "border-width", "roundness", "tag", "to", "href", "elevation"]);
}
const BcKpi = /* @__PURE__ */ _export_sfc(_sfc_main$X, [["render", _sfc_render$V]]);
BcKpi.install = (Vue) => {
  Vue.component(BcKpi.name, BcKpi);
};
const DEFAULT_LABELS$g = {
  sidebarLeft: "Left sidebar",
  sidebarRight: "Right sidebar"
};
const TOGGLE_CELL_WIDTH = 42;
const DRAG_LOCK = 10;
const SWIPE_RATIO = 1.2;
const SWIPE_EDGE = 20;
const SWIPE_AREA_WIDTH = 16;
const FLING_VELOCITY = 0.3;
const FLING_PAUSE = 100;
const SWIPE_IGNORED = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-no-swipe]';
const isHorizontallyScrollable = (element) => {
  const overflowX = getComputedStyle(element).overflowX;
  return (overflowX === "auto" || overflowX === "scroll") && element.scrollWidth > element.clientWidth;
};
const _sfc_main$W = {
  name: "BcLayout",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-layout-${this.uuid()}`,
      baseCss: this.componentBaseCss("layout"),
      sidebarLeftInternal: null,
      sidebarRightInternal: null,
      mainInternal: null,
      headerInternal: null,
      footerInternal: null,
      sidebarsCollapsedWidthInternal: null,
      toggleCellWidth: TOGGLE_CELL_WIDTH,
      swipeStart: null,
      // the sidebar following the finger: { side, opening, min, max, width }
      drag: null
    };
  },
  props: {
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    sidebarsCollapsedWidth: {
      type: Number,
      default: 0
    },
    floatingSidebars: {
      type: Boolean,
      default: false
    },
    floatingSidebarsBlockerBlur: {
      type: Boolean,
      default: true
    },
    headerHeight: {
      type: Number,
      default: 42
    },
    footerHeight: {
      type: Number,
      default: 42
    },
    sidebarLeft: {
      type: Object,
      default() {
        return {
          width: 260,
          elevation: "none",
          iconOpen: "menu-close",
          iconClose: "menu-open",
          expanded: true,
          zIndex: 900,
          overflow: "auto"
        };
      }
    },
    sidebarRight: {
      type: Object,
      default() {
        return {
          width: 260,
          elevation: "none",
          iconOpen: "menu-open",
          iconClose: "menu-close",
          expanded: true,
          zIndex: 900,
          overflow: "auto"
        };
      }
    },
    swipeSidebars: {
      type: Boolean,
      default: true
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    main: {
      type: Object,
      default() {
        return {
          maxWidth: "960px",
          minWidth: "200px"
        };
      }
    },
    header: {
      type: Object,
      default() {
        return {
          elevation: "none",
          zIndex: 800
        };
      }
    },
    footer: {
      type: Object,
      default() {
        return {
          elevation: "none",
          zIndex: 800
        };
      }
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$g,
        ...this.labels
      };
    },
    floatingSidebarsBlockerZIndex() {
      const sidebarLeftInternal = this.sidebarLeftInternal;
      const sidebarRightInternal = this.sidebarRightInternal;
      let zIndex = 0;
      if (sidebarLeftInternal) {
        zIndex += sidebarLeftInternal.zIndex;
      }
      if (sidebarRightInternal) {
        zIndex += sidebarRightInternal.zIndex;
      }
      return zIndex / 2 - 10;
    },
    // while a floating sidebar is dragged, the blocker fades with it
    floatingSidebarsBlockerStyle() {
      const drag = this.drag;
      if (!drag || !this.floatingSidebars || drag.max <= drag.min) {
        return null;
      }
      return { opacity: (drag.width - drag.min) / (drag.max - drag.min) };
    },
    floatingSidebarsBlockerCssClasses() {
      return [
        `${this.baseCss}-floating-sidebars-blocker`,
        this.floatingSidebars && (this.sidebarLeftInternal.expanded || this.sidebarRightInternal.expanded) ? "opacity-100" : ["opacity-0", "pointer-events-none"],
        this.floatingSidebarsBlockerBlur ? `${this.baseCss}-floating-sidebars-blocker-blur` : null,
        "fixed",
        "left-0",
        "top-0",
        "right-0",
        "bottom-0",
        "h-dvh-full"
      ];
    },
    sidebarLeftToggleIcon() {
      const sidebarLeftInternal = this.sidebarLeftInternal;
      return sidebarLeftInternal[sidebarLeftInternal.expanded ? "iconClose" : "iconOpen"];
    },
    sidebarRightToggleIcon() {
      const sidebarRightInternal = this.sidebarRightInternal;
      return sidebarRightInternal[sidebarRightInternal.expanded ? "iconClose" : "iconOpen"];
    },
    ifSlotsFooter() {
      return this.$slots["footer"] && this.footerInternal;
    },
    ifSlotsSidebarRightControls() {
      return this.$slots["sidebar-right-controls"] && this.isOpenOrDragged("right");
    },
    ifSlotsSidebarRight() {
      return this.$slots["sidebar-right"] && this.sidebarRightInternal;
    },
    // without a header slot the header still renders when it has to hold a sidebar toggle
    ifSlotsHeader() {
      return (this.$slots["header"] || this.sidebarLeftHidden || this.sidebarRightHidden) && this.headerInternal;
    },
    // collapsed to nothing: the sidebar's toggle is shown in the header instead
    sidebarLeftHidden() {
      return Boolean(this.$slots["sidebar-left"] && this.sidebarLeftInternal && !this.isOpenOrDragged("left") && !this.sidebarsCollapsedWidthInternal);
    },
    sidebarRightHidden() {
      return Boolean(this.$slots["sidebar-right"] && this.sidebarRightInternal && !this.isOpenOrDragged("right") && !this.sidebarsCollapsedWidthInternal);
    },
    ifSlotsSidebarLeftControls() {
      return this.$slots["sidebar-left-controls"] && this.isOpenOrDragged("left");
    },
    ifSlotsSidebarLeft() {
      return this.$slots["sidebar-left"] && this.sidebarLeftInternal;
    },
    ifSlotsMain() {
      return this.$slots["main"] && this.mainInternal && this.sidebarLeftInternal && this.sidebarRightInternal && this.headerInternal;
    },
    sidebarRightCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-sidebar`,
        `${baseCss}-sidebar-right`,
        "cursor-default",
        "fixed",
        "top-0",
        "right-0",
        "bottom-0",
        "h-dvh-full",
        `shadow-${this.sidebarRightInternal.elevation}`,
        this.sidebarRightHidden ? `${baseCss}-sidebar-hidden` : null
      ];
    },
    sidebarRightSlotCssClasses() {
      const sidebarRightInternal = this.sidebarRightInternal;
      return [
        `${this.baseCss}-sidebar-slot`,
        this.isOpenOrDragged("right") ? null : "hidden",
        `overflow-${sidebarRightInternal.overflow}`,
        "p-2"
      ];
    },
    mainCssClasses() {
      return [
        `${this.baseCss}-main`,
        "cursor-default"
      ];
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.floatingSidebars ? `${baseCss}-floating-sidebars` : null,
        this.swipeSidebars ? `${baseCss}-swipe` : null,
        this.drag ? `${baseCss}-dragging` : null,
        "h-dvh-full"
      ];
    },
    sidebarLeftCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-sidebar`,
        `${baseCss}-sidebar-left`,
        "cursor-default",
        "fixed",
        "top-0",
        "left-0",
        "bottom-0",
        "h-dvh-full",
        `shadow-${this.sidebarLeftInternal.elevation}`,
        this.sidebarLeftHidden ? `${baseCss}-sidebar-hidden` : null
      ];
    },
    sidebarLeftSlotCssClasses() {
      const sidebarLeftInternal = this.sidebarLeftInternal;
      return [
        `${this.baseCss}-sidebar-slot`,
        this.isOpenOrDragged("left") ? null : "hidden",
        `overflow-${sidebarLeftInternal.overflow}`,
        "p-2"
      ];
    },
    headerCssClasses() {
      return [
        `${this.baseCss}-header`,
        "cursor-default",
        `shadow-${this.headerInternal.elevation}`,
        "flex",
        "align-items-center",
        "fixed",
        "top-0",
        "left-0",
        "right-0"
      ];
    },
    footerCssClasses() {
      return [
        `${this.baseCss}-footer`,
        `shadow-${this.footerInternal.elevation}`,
        "cursor-default",
        "fixed",
        "bottom-0",
        "left-0",
        "right-0"
      ];
    }
  },
  mounted() {
    this.init();
    this.$el.addEventListener("touchstart", this.onTouchStart, { passive: true });
  },
  beforeUnmount() {
    this.$el.removeEventListener("touchstart", this.onTouchStart);
    this.unbindTouch();
  },
  methods: {
    init() {
      this.sidebarLeftInternal = this.sidebarLeft;
      this.sidebarRightInternal = this.sidebarRight;
      this.mainInternal = this.main;
      this.headerInternal = this.header;
      this.footerInternal = this.footer;
      this.sidebarsCollapsedWidthInternal = this.sidebarsCollapsedWidth;
      if (!this.$slots["sidebar-left"]) {
        this.sidebarLeftInternal.width = 0;
      }
      if (!this.$slots["sidebar-right"]) {
        this.sidebarRightInternal.width = 0;
      }
    },
    // a one-finger touch that may become a swipe: not near the screen edges, not on form fields or content
    // that scrolls sideways itself
    onTouchStart($event) {
      this.swipeStart = null;
      if (!this.swipeSidebars || $event.touches.length !== 1) {
        return;
      }
      const touch = $event.touches[0];
      let element = $event.target instanceof Element ? $event.target : null;
      const onToggle = Boolean(element && element.closest(`.${this.baseCss}-header-toggle, .${this.baseCss}-sidebar-toggle-icon-cell, .${this.baseCss}-swipe-area`));
      if (!onToggle && (touch.clientX < SWIPE_EDGE || touch.clientX > window.innerWidth - SWIPE_EDGE)) {
        return;
      }
      if (element && element.closest(SWIPE_IGNORED)) {
        return;
      }
      while (element && element !== this.$el) {
        if (isHorizontallyScrollable(element)) {
          return;
        }
        element = element.parentElement;
      }
      this.swipeStart = { x: touch.clientX, y: touch.clientY };
      this.bindTouch($event.target);
    },
    // the rest of a touch is dispatched to the element it started on, even once that is removed from the page
    // (e.g. a header toggle, gone as soon as its sidebar opens), where it no longer bubbles up to the root: so the
    // listeners go on that element. touchmove isn't passive: a sidebar drag stops the page from scrolling
    bindTouch(target) {
      this.unbindTouch();
      this.touchTarget = target;
      target.addEventListener("touchmove", this.onTouchMove, { passive: false });
      target.addEventListener("touchend", this.onTouchEnd, { passive: true });
      target.addEventListener("touchcancel", this.onTouchCancel, { passive: true });
    },
    unbindTouch() {
      const target = this.touchTarget;
      if (target) {
        target.removeEventListener("touchmove", this.onTouchMove);
        target.removeEventListener("touchend", this.onTouchEnd);
        target.removeEventListener("touchcancel", this.onTouchCancel);
      }
      this.touchTarget = null;
    },
    // the first DRAG_LOCK px decide: mostly horizontal starts a drag of the sidebar the direction moves, anything
    // else is left to the page (scrolling); while dragging, the sidebar's width follows the finger
    onTouchMove($event) {
      const start = this.swipeStart;
      if (!start || $event.touches.length !== 1) {
        return;
      }
      const touch = $event.touches[0];
      const deltaX = touch.clientX - start.x;
      const deltaY = touch.clientY - start.y;
      if (!this.drag) {
        if (Math.abs(deltaX) < DRAG_LOCK && Math.abs(deltaY) < DRAG_LOCK) {
          return;
        }
        const drag2 = Math.abs(deltaX) >= Math.abs(deltaY) * SWIPE_RATIO ? this.dragTarget(deltaX > 0 ? "right" : "left") : null;
        if (!drag2) {
          this.swipeStart = null;
          return;
        }
        start.x = touch.clientX;
        this.drag = drag2;
        const selection = window.getSelection && window.getSelection();
        if (selection) {
          selection.removeAllRanges();
        }
      }
      if ($event.cancelable) {
        $event.preventDefault();
      }
      const drag = this.drag;
      const moved = touch.clientX - start.x;
      const outwards = drag.side === "left" ? moved : -moved;
      const width = (drag.opening ? drag.min : drag.max) + outwards;
      drag.width = Math.min(drag.max, Math.max(drag.min, width));
      start.samples = [...(start.samples || []).slice(-4), { x: touch.clientX, time: $event.timeStamp }];
    },
    onTouchEnd($event) {
      const start = this.swipeStart;
      const drag = this.drag;
      this.swipeStart = null;
      if (!$event.touches.length) {
        this.unbindTouch();
      }
      if (!drag) {
        return;
      }
      const samples = start && start.samples || [];
      const first = samples[0];
      const last = samples[samples.length - 1];
      const resting = !last || $event.timeStamp - last.time > FLING_PAUSE;
      const velocity = !resting && last.time > first.time ? (last.x - first.x) / (last.time - first.time) : 0;
      const outwardsVelocity = drag.side === "left" ? velocity : -velocity;
      let open = drag.width - drag.min > (drag.max - drag.min) / 2;
      if (Math.abs(outwardsVelocity) > FLING_VELOCITY) {
        open = outwardsVelocity > 0;
      }
      this[drag.side === "left" ? "sidebarLeftInternal" : "sidebarRightInternal"].expanded = open;
      this.drag = null;
    },
    onTouchCancel() {
      this.swipeStart = null;
      this.drag = null;
      this.unbindTouch();
    },
    // a drag first closes the open sidebar it pushes back, otherwise opens the one it pulls in
    dragTarget(direction) {
      const left = this.$slots["sidebar-left"] ? this.sidebarLeftInternal : null;
      const right = this.$slots["sidebar-right"] ? this.sidebarRightInternal : null;
      const [closing, opening] = direction === "right" ? [right, left] : [left, right];
      const make = (sidebar, isOpening) => ({
        side: sidebar === left ? "left" : "right",
        opening: isOpening,
        min: this.sidebarsCollapsedWidthInternal || 0,
        max: sidebar.width,
        width: isOpening ? this.sidebarsCollapsedWidthInternal || 0 : sidebar.width
      });
      if (closing && closing.expanded) {
        return make(closing, false);
      }
      if (opening && !opening.expanded) {
        return make(opening, true);
      }
      return null;
    },
    showSwipeArea(side) {
      const sidebar = side === "left" ? this.sidebarLeftInternal : this.sidebarRightInternal;
      return Boolean(this.swipeSidebars && sidebar && this.$slots[`sidebar-${side}`] && !this.isOpenOrDragged(side));
    },
    // below the header (its icons stay tappable), just under the sidebar
    swipeAreaStyle(side) {
      const sidebar = side === "left" ? this.sidebarLeftInternal : this.sidebarRightInternal;
      return {
        top: `${this.headerHeight}px`,
        width: `${SWIPE_AREA_WIDTH}px`,
        zIndex: sidebar.zIndex - 1
      };
    },
    isOpenOrDragged(side) {
      const sidebar = side === "left" ? this.sidebarLeftInternal : this.sidebarRightInternal;
      return Boolean(sidebar && sidebar.expanded || this.drag && this.drag.side === side);
    },
    // the current width: the dragged one, else expanded or collapsed
    sidebarWidth(side) {
      if (this.drag && this.drag.side === side) {
        return this.drag.width;
      }
      const sidebar = side === "left" ? this.sidebarLeftInternal : this.sidebarRightInternal;
      return sidebar.expanded ? sidebar.width : this.sidebarsCollapsedWidthInternal;
    },
    // a sidebar keeps its full width and slides out (its content doesn't reflow while it moves, and a transform is
    // animated without layout): shifted outwards by the part that isn't shown; dragged: by the dragged width
    sidebarTransform(side, dragged = false) {
      const sidebar = side === "left" ? this.sidebarLeftInternal : this.sidebarRightInternal;
      const shown = dragged ? this.drag.width : sidebar.expanded ? sidebar.width : this.sidebarsCollapsedWidthInternal;
      const shift = Math.max(0, sidebar.width - shown);
      return shift ? `translateX(${side === "left" ? -shift : shift}px)` : "none";
    },
    // inline, beating the reactive style's transform, so a drag doesn't rewrite the style sheet on every move
    dragStyle(side) {
      return this.drag && this.drag.side === side ? { transform: this.sidebarTransform(side, true) } : null;
    },
    toggleSidebar(sidebar) {
      const side = sidebar === "sidebarLeft" ? "left" : "right";
      const hadFocus = [`${this.id}-${side}-toggle`, `${this.id}-${side}-header-toggle`].includes(document.activeElement && document.activeElement.id);
      this[`${sidebar}Internal`].expanded = !this[`${sidebar}Internal`].expanded;
      if (hadFocus) {
        this.$nextTick(() => {
          const toggle = document.getElementById(`${this.id}-${side}-${this[`${sidebar}Hidden`] ? "header-toggle" : "toggle"}`);
          if (toggle) {
            toggle.focus();
          }
        });
      }
    },
    hideSidebars() {
      const sidebarLeftInternal = this.sidebarLeftInternal;
      const sidebarRightInternal = this.sidebarRightInternal;
      if (sidebarLeftInternal) {
        sidebarLeftInternal.expanded = false;
      }
      if (sidebarRightInternal) {
        sidebarRightInternal.expanded = false;
      }
    }
  }
};
const _hoisted_1$r = ["id", "aria-label"];
const _hoisted_2$d = ["id", "aria-label", "aria-expanded", "aria-controls"];
const _hoisted_3$9 = ["id", "aria-label", "aria-expanded", "aria-controls"];
const _hoisted_4$5 = ["id", "aria-label", "aria-expanded", "aria-controls"];
const _hoisted_5$3 = ["id", "aria-label"];
const _hoisted_6$2 = ["id", "aria-label", "aria-expanded", "aria-controls"];
function _sfc_render$U(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $options.ifSlotsSidebarLeft ? (openBlock(), createElementBlock("aside", {
        key: 0,
        id: `${$data.id}-left`,
        "aria-label": $options.currentLabels.sidebarLeft,
        class: normalizeClass($options.sidebarLeftCssClasses),
        style: normalizeStyle($options.dragStyle("left"))
      }, [
        createVNode(_component_bc_container, null, {
          default: withCtx(() => [
            createVNode(_component_bc_table_layout, {
              role: "none",
              "y-align": "middle",
              "equal-cells": ""
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_table_layout_row, { role: "none" }, {
                  default: withCtx(() => [
                    $options.ifSlotsSidebarLeftControls ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                      key: 0,
                      role: "none",
                      "x-align": "left",
                      class: normalizeClass(["p-2"])
                    }, {
                      default: withCtx(() => [
                        renderSlot(_ctx.$slots, "sidebar-left-controls")
                      ]),
                      _: 3
                    })) : createCommentVNode("", true),
                    createVNode(_component_bc_table_layout_cell, {
                      role: "none",
                      "x-align": "right",
                      class: normalizeClass([`${$data.baseCss}-sidebar-toggle-icon-cell`, "p-2"])
                    }, {
                      default: withCtx(() => [
                        createElementVNode("button", {
                          type: "button",
                          id: `${$data.id}-left-toggle`,
                          "aria-label": $options.currentLabels.sidebarLeft,
                          "aria-expanded": $options.isOpenOrDragged("left") ? "true" : "false",
                          "aria-controls": `${$data.id}-left`,
                          class: normalizeClass([`${$data.baseCss}-toggle`, "cursor-pointer"]),
                          onClick: _cache[0] || (_cache[0] = ($event) => $options.toggleSidebar("sidebarLeft"))
                        }, [
                          createVNode(_component_bc_icon, {
                            provider: $props.iconsProvider,
                            name: $options.sidebarLeftToggleIcon
                          }, null, 8, ["provider", "name"])
                        ], 10, _hoisted_2$d)
                      ]),
                      _: 1
                    }, 8, ["class"])
                  ]),
                  _: 3
                })
              ]),
              _: 3
            }),
            createVNode(_component_bc_container, {
              display: "initial",
              class: normalizeClass($options.sidebarLeftSlotCssClasses)
            }, {
              default: withCtx(() => [
                renderSlot(_ctx.$slots, "sidebar-left")
              ]),
              _: 3
            }, 8, ["class"])
          ]),
          _: 3
        }),
        createVNode(_component_bc_reactive_style, null, {
          default: withCtx(() => [
            createTextVNode(" ." + toDisplayString($data.baseCss) + "-sidebar-left { z-index: " + toDisplayString($data.sidebarLeftInternal.zIndex) + "; width: " + toDisplayString($data.sidebarLeftInternal.width) + "px; transform: " + toDisplayString($options.sidebarTransform("left")) + "; } ", 1)
          ]),
          _: 1
        })
      ], 14, _hoisted_1$r)) : createCommentVNode("", true),
      $options.ifSlotsHeader ? (openBlock(), createElementBlock("header", {
        key: 1,
        class: normalizeClass($options.headerCssClasses)
      }, [
        $options.sidebarLeftHidden ? (openBlock(), createElementBlock("span", {
          key: 0,
          class: normalizeClass([`${$data.baseCss}-header-toggle`, "p-2", "flex-shrink-0"])
        }, [
          createElementVNode("button", {
            type: "button",
            id: `${$data.id}-left-header-toggle`,
            "aria-label": $options.currentLabels.sidebarLeft,
            "aria-expanded": $options.isOpenOrDragged("left") ? "true" : "false",
            "aria-controls": `${$data.id}-left`,
            class: normalizeClass([`${$data.baseCss}-toggle`, "cursor-pointer"]),
            onClick: _cache[1] || (_cache[1] = ($event) => $options.toggleSidebar("sidebarLeft"))
          }, [
            createVNode(_component_bc_icon, {
              provider: $props.iconsProvider,
              name: $options.sidebarLeftToggleIcon
            }, null, 8, ["provider", "name"])
          ], 10, _hoisted_3$9)
        ], 2)) : createCommentVNode("", true),
        createVNode(_component_bc_container, {
          class: normalizeClass(["p-2", "flex-grow-1", "min-w-0"])
        }, {
          default: withCtx(() => [
            renderSlot(_ctx.$slots, "header")
          ]),
          _: 3
        }),
        $options.sidebarRightHidden ? (openBlock(), createElementBlock("span", {
          key: 1,
          class: normalizeClass([`${$data.baseCss}-header-toggle`, "p-2", "flex-shrink-0"])
        }, [
          createElementVNode("button", {
            type: "button",
            id: `${$data.id}-right-header-toggle`,
            "aria-label": $options.currentLabels.sidebarRight,
            "aria-expanded": $options.isOpenOrDragged("right") ? "true" : "false",
            "aria-controls": `${$data.id}-right`,
            class: normalizeClass([`${$data.baseCss}-toggle`, "cursor-pointer"]),
            onClick: _cache[2] || (_cache[2] = ($event) => $options.toggleSidebar("sidebarRight"))
          }, [
            createVNode(_component_bc_icon, {
              provider: $props.iconsProvider,
              name: $options.sidebarRightToggleIcon
            }, null, 8, ["provider", "name"])
          ], 10, _hoisted_4$5)
        ], 2)) : createCommentVNode("", true),
        createVNode(_component_bc_reactive_style, null, {
          default: withCtx(() => [
            createTextVNode(" ." + toDisplayString($data.baseCss) + "-header { z-index: " + toDisplayString($data.headerInternal.zIndex) + "; } ", 1)
          ]),
          _: 1
        })
      ], 2)) : createCommentVNode("", true),
      $options.ifSlotsMain ? (openBlock(), createElementBlock("main", {
        key: 2,
        class: normalizeClass($options.mainCssClasses)
      }, [
        createVNode(_component_bc_container, {
          class: normalizeClass([`${$data.baseCss}-main-inner`, "py-4", "px-2", "m-auto"])
        }, {
          default: withCtx(() => [
            renderSlot(_ctx.$slots, "main")
          ]),
          _: 3
        }, 8, ["class"]),
        !$props.floatingSidebars ? (openBlock(), createBlock(_component_bc_reactive_style, { key: 0 }, {
          default: withCtx(() => [
            createTextVNode(" ." + toDisplayString($data.baseCss) + "-main, ." + toDisplayString($data.baseCss) + "-header, ." + toDisplayString($data.baseCss) + "-footer { margin-left: " + toDisplayString(_ctx.$slots["sidebar-left"] ? $options.sidebarWidth("left") : 0) + "px; margin-right: " + toDisplayString(_ctx.$slots["sidebar-right"] ? $options.sidebarWidth("right") : 0) + "px; } ", 1)
          ]),
          _: 1
        })) : (openBlock(), createBlock(_component_bc_reactive_style, { key: 1 }, {
          default: withCtx(() => [
            createTextVNode(" ." + toDisplayString($data.baseCss) + "-floating-sidebars-blocker { z-index: " + toDisplayString($options.floatingSidebarsBlockerZIndex) + "; } ." + toDisplayString($data.baseCss) + "-main, ." + toDisplayString($data.baseCss) + "-header, ." + toDisplayString($data.baseCss) + "-footer { margin-left: " + toDisplayString(_ctx.$slots["sidebar-left"] && !$data.sidebarLeftInternal.expanded ? $data.sidebarsCollapsedWidthInternal : 0) + "px; margin-right: " + toDisplayString(_ctx.$slots["sidebar-right"] && !$data.sidebarRightInternal.expanded ? $data.sidebarsCollapsedWidthInternal : 0) + "px; } ." + toDisplayString($data.baseCss) + "-header, ." + toDisplayString($data.baseCss) + "-footer { padding-left: " + toDisplayString(_ctx.$slots["sidebar-left"] && $data.sidebarLeftInternal.expanded ? $data.sidebarsCollapsedWidthInternal : 0) + "px; padding-right: " + toDisplayString(_ctx.$slots["sidebar-right"] && $data.sidebarRightInternal.expanded ? $data.sidebarsCollapsedWidthInternal : 0) + "px; } ", 1)
          ]),
          _: 1
        })),
        createVNode(_component_bc_reactive_style, null, {
          default: withCtx(() => [
            createTextVNode(" ." + toDisplayString($data.baseCss) + "-main { margin-top: " + toDisplayString($props.headerHeight) + "px; min-height: calc(100dvh - " + toDisplayString($props.headerHeight) + "px); } ." + toDisplayString($data.baseCss) + "-main ." + toDisplayString($data.baseCss) + "-main-inner { max-width: " + toDisplayString($props.main.maxWidth) + "; min-width: " + toDisplayString($props.main.minWidth) + "; } ", 1)
          ]),
          _: 1
        })
      ], 2)) : createCommentVNode("", true),
      $options.ifSlotsSidebarRight ? (openBlock(), createElementBlock("aside", {
        key: 3,
        id: `${$data.id}-right`,
        "aria-label": $options.currentLabels.sidebarRight,
        class: normalizeClass($options.sidebarRightCssClasses),
        style: normalizeStyle($options.dragStyle("right"))
      }, [
        createVNode(_component_bc_container, null, {
          default: withCtx(() => [
            createVNode(_component_bc_table_layout, {
              role: "none",
              "y-align": "middle",
              "equal-cells": ""
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_table_layout_row, { role: "none" }, {
                  default: withCtx(() => [
                    createVNode(_component_bc_table_layout_cell, {
                      role: "none",
                      "x-align": "left",
                      class: normalizeClass([`${$data.baseCss}-sidebar-toggle-icon-cell`, "p-2"])
                    }, {
                      default: withCtx(() => [
                        createElementVNode("button", {
                          type: "button",
                          id: `${$data.id}-right-toggle`,
                          "aria-label": $options.currentLabels.sidebarRight,
                          "aria-expanded": $options.isOpenOrDragged("right") ? "true" : "false",
                          "aria-controls": `${$data.id}-right`,
                          class: normalizeClass([`${$data.baseCss}-toggle`, "cursor-pointer"]),
                          onClick: _cache[3] || (_cache[3] = ($event) => $options.toggleSidebar("sidebarRight"))
                        }, [
                          createVNode(_component_bc_icon, {
                            provider: $props.iconsProvider,
                            name: $options.sidebarRightToggleIcon
                          }, null, 8, ["provider", "name"])
                        ], 10, _hoisted_6$2)
                      ]),
                      _: 1
                    }, 8, ["class"]),
                    $options.ifSlotsSidebarRightControls ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                      key: 0,
                      role: "none",
                      "x-align": "left",
                      class: normalizeClass(["p-2"])
                    }, {
                      default: withCtx(() => [
                        renderSlot(_ctx.$slots, "sidebar-right-controls")
                      ]),
                      _: 3
                    })) : createCommentVNode("", true)
                  ]),
                  _: 3
                })
              ]),
              _: 3
            }),
            createVNode(_component_bc_container, {
              display: "initial",
              class: normalizeClass($options.sidebarRightSlotCssClasses)
            }, {
              default: withCtx(() => [
                renderSlot(_ctx.$slots, "sidebar-right")
              ]),
              _: 3
            }, 8, ["class"])
          ]),
          _: 3
        }),
        createVNode(_component_bc_reactive_style, null, {
          default: withCtx(() => [
            createTextVNode(" ." + toDisplayString($data.baseCss) + "-sidebar-right { z-index: " + toDisplayString($data.sidebarRightInternal.zIndex) + "; width: " + toDisplayString($data.sidebarRightInternal.width) + "px; transform: " + toDisplayString($options.sidebarTransform("right")) + "; } ", 1)
          ]),
          _: 1
        })
      ], 14, _hoisted_5$3)) : createCommentVNode("", true),
      $options.ifSlotsFooter ? (openBlock(), createElementBlock("footer", {
        key: 4,
        class: normalizeClass($options.footerCssClasses)
      }, [
        createVNode(_component_bc_container, {
          class: normalizeClass(["p-2"])
        }, {
          default: withCtx(() => [
            renderSlot(_ctx.$slots, "footer")
          ]),
          _: 3
        }),
        createVNode(_component_bc_reactive_style, null, {
          default: withCtx(() => [
            createTextVNode(" ." + toDisplayString($data.baseCss) + "-footer { z-index: " + toDisplayString($data.footerInternal.zIndex) + "; } ", 1)
          ]),
          _: 1
        })
      ], 2)) : createCommentVNode("", true),
      createVNode(_component_bc_reactive_style, null, {
        default: withCtx(() => [
          createTextVNode(" ." + toDisplayString($data.baseCss) + " ." + toDisplayString($data.baseCss) + "-sidebar-toggle-icon-cell { width: " + toDisplayString($data.sidebarsCollapsedWidthInternal || $data.toggleCellWidth) + "px; } ." + toDisplayString($data.baseCss) + " ." + toDisplayString($data.baseCss) + "-header { min-height: " + toDisplayString($props.headerHeight) + "px; } ." + toDisplayString($data.baseCss) + " ." + toDisplayString($data.baseCss) + "-footer { min-height: " + toDisplayString($props.footerHeight) + "px; } ", 1)
        ]),
        _: 1
      }),
      $data.sidebarLeftInternal && $data.sidebarRightInternal ? (openBlock(), createBlock(_component_bc_container, {
        key: 5,
        class: normalizeClass($options.floatingSidebarsBlockerCssClasses),
        style: normalizeStyle($options.floatingSidebarsBlockerStyle),
        onClick: $options.hideSidebars
      }, null, 8, ["class", "style", "onClick"])) : createCommentVNode("", true),
      $options.showSwipeArea("left") ? (openBlock(), createElementBlock("span", {
        key: 6,
        "aria-hidden": "true",
        class: normalizeClass([`${$data.baseCss}-swipe-area`, `${$data.baseCss}-swipe-area-left`, "fixed", "left-0", "bottom-0"]),
        style: normalizeStyle($options.swipeAreaStyle("left"))
      }, null, 6)) : createCommentVNode("", true),
      $options.showSwipeArea("right") ? (openBlock(), createElementBlock("span", {
        key: 7,
        "aria-hidden": "true",
        class: normalizeClass([`${$data.baseCss}-swipe-area`, `${$data.baseCss}-swipe-area-right`, "fixed", "right-0", "bottom-0"]),
        style: normalizeStyle($options.swipeAreaStyle("right"))
      }, null, 6)) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcLayout = /* @__PURE__ */ _export_sfc(_sfc_main$W, [["render", _sfc_render$U]]);
BcLayout.install = (Vue) => {
  Vue.component(BcLayout.name, BcLayout);
};
const _sfc_main$V = {
  name: "BcLazyImage",
  mixins: [
    methods
  ],
  data() {
    return {
      observer: null,
      loading: true,
      image: null,
      error: false,
      baseCss: this.componentBaseCss("lazy-image")
    };
  },
  computed: {
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.loading ? ["cursor-wait", `${baseCss}-loading`] : null,
        this.error ? [`${baseCss}-error`] : null,
        this.block ? null : ["align-middle"],
        this.width ? null : ["w-full"],
        "select-none"
      ];
    },
    loadingIconCssClasses() {
      return [
        this.error ? null : "animate-spin",
        this.makeFontSize(this.iconsSize)
      ];
    },
    componentStyle() {
      return {
        width: this.width,
        height: this.height,
        background: this.loading ? null : `url("${this.src}") no-repeat center/${this.backgroundSize}`,
        aspectRatio: !this.height && !this.width ? this.aspectRatio : null
      };
    }
  },
  props: {
    aspectRatio: {
      type: String,
      default: "4/3"
    },
    backgroundSize: {
      type: String,
      default: "cover"
    },
    block: {
      type: Boolean,
      default: true
    },
    errorIcon: {
      type: String,
      default: "image-broken-variant"
    },
    height: {
      type: String
    },
    href: {
      type: String
    },
    loadingIcon: {
      type: String,
      default: "loading"
    },
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    iconsSize: {
      default: "3xl"
    },
    options: {
      type: Object,
      default() {
        return {
          root: null,
          rootMargin: "0px",
          scrollMargin: "0px",
          threshold: 1
        };
      }
    },
    src: {
      type: String,
      required: true
    },
    tag: {
      type: String,
      default: "figure"
    },
    to: {
      type: String
    },
    width: {
      type: String
    }
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      if (this.loading) {
        const target = this.$el;
        this.observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const src = this.src;
              const eventData = { src, el: target, component: this };
              this.image = new Image();
              this.image.src = this.src;
              this.image.onerror = () => {
                this.error = true;
                this.$emit("error", eventData);
              };
              this.image.onload = () => {
                this.image = null;
                this.$emit("load", eventData);
              };
              this.loading = false;
              this.observer.unobserve(target);
            }
          });
        }, this.options);
        this.observer.observe(target);
      }
    }
  }
};
const _hoisted_1$q = {
  key: 0,
  class: /* @__PURE__ */ normalizeClass(["flex", "align-items-center", "justify-content-center", "h-full"])
};
function _sfc_render$T(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: $props.tag,
    to: $props.to,
    href: $props.href,
    display: $props.block ? "block" : "inline-block",
    style: normalizeStyle($options.componentStyle),
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $data.loading || $data.error ? (openBlock(), createElementBlock("div", _hoisted_1$q, [
        createVNode(_component_bc_icon, {
          size: $props.iconsSize,
          provider: $props.iconsProvider,
          name: $data.loading ? $props.loadingIcon : $props.errorIcon,
          class: normalizeClass($options.loadingIconCssClasses)
        }, null, 8, ["size", "provider", "name", "class"])
      ])) : createCommentVNode("", true)
    ]),
    _: 1
  }, 8, ["tag", "to", "href", "display", "style", "class"]);
}
const BcLazyImage = /* @__PURE__ */ _export_sfc(_sfc_main$V, [["render", _sfc_render$T]]);
BcLazyImage.install = (Vue) => {
  Vue.component(BcLazyImage.name, BcLazyImage);
};
const _sfc_main$U = {
  name: "BcList",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("list", [])
    };
  },
  computed: {
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.hoverable ? `${baseCss}-hoverable` : null,
        this.clickable ? ["cursor-pointer"] : null,
        this.disabled && !this.inert ? ["disabled"] : null,
        this.divider ? `${baseCss}-divider` : null,
        this.maxHeight ? ["overflow-auto"] : null,
        this.makeElevation(this.elevation),
        "select-none",
        "bc-container"
      ];
    }
  },
  props: {
    clickable: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    divider: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "none"
    },
    hoverable: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    maxHeight: {
      type: String
    }
  }
};
const _hoisted_1$p = ["inert"];
function _sfc_render$S(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert,
    style: normalizeStyle({ maxHeight: $props.maxHeight })
  }, [
    createVNode(_component_bc_table_layout, {
      role: "none",
      "y-align": "middle"
    }, {
      default: withCtx(() => [
        renderSlot(_ctx.$slots, "default")
      ]),
      _: 3
    })
  ], 14, _hoisted_1$p);
}
const BcList = /* @__PURE__ */ _export_sfc(_sfc_main$U, [["render", _sfc_render$S]]);
BcList.install = (Vue) => {
  Vue.component(BcList.name, BcList);
};
const _sfc_main$T = {
  name: "BcListItem",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("list-item")
    };
  },
  computed: {
    isLink() {
      return ["a", "router-link"].includes(this.tag) || !!this.href || !!this.to;
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        ["a", "router-link"].includes(this.tag) ? "cursor-pointer" : null,
        "table-layout-row",
        "bc-table-layout-row"
      ];
    }
  },
  props: {
    disabled: {
      type: Boolean
    },
    href: {
      type: String
    },
    inert: {
      type: Boolean
    },
    tag: {
      type: String,
      default: "div"
    },
    to: {
      type: String
    }
  }
};
function _sfc_render$R(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createBlock(resolveDynamicComponent($props.tag), {
    role: $options.isLink ? null : "none",
    inert: $props.inert,
    to: $props.to,
    href: $props.href,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["role", "inert", "to", "href", "class"]);
}
const BcListItem = /* @__PURE__ */ _export_sfc(_sfc_main$T, [["render", _sfc_render$R]]);
BcListItem.install = (Vue) => {
  Vue.component(BcListItem.name, BcListItem);
};
const _sfc_main$S = {
  name: "BcListItemContent",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("list-item-content")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.padding,
        "w-full"
      ];
    }
  },
  props: {
    padding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    }
  }
};
function _sfc_render$Q(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  return openBlock(), createBlock(_component_bc_table_layout_cell, {
    role: "none",
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcListItemContent = /* @__PURE__ */ _export_sfc(_sfc_main$S, [["render", _sfc_render$Q]]);
BcListItemContent.install = (Vue) => {
  Vue.component(BcListItemContent.name, BcListItemContent);
};
const _sfc_main$R = {
  name: "BcListItemContentSubTitle",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("list-item-content-sub-title")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeFontSize(this.fontSize),
        this.makeFontWeight(this.fontWeight),
        this.truncate ? "truncate" : null
      ];
    }
  },
  props: {
    fontSize: {
      type: String,
      default: "xs"
    },
    fontWeight: {
      type: String,
      default: "normal"
    },
    truncate: {
      type: Boolean,
      default: true
    }
  }
};
function _sfc_render$P(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcListItemContentSubTitle = /* @__PURE__ */ _export_sfc(_sfc_main$R, [["render", _sfc_render$P]]);
BcListItemContentSubTitle.install = (Vue) => {
  Vue.component(BcListItemContentSubTitle.name, BcListItemContentSubTitle);
};
const _sfc_main$Q = {
  name: "BcListItemContentTitle",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("list-item-content-title")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeFontSize(this.fontSize),
        this.makeFontWeight(this.fontWeight),
        this.truncate ? "truncate" : null
      ];
    }
  },
  props: {
    fontSize: {
      type: String,
      default: "sm"
    },
    fontWeight: {
      type: String,
      default: "semibold"
    },
    truncate: {
      type: Boolean,
      default: true
    }
  }
};
function _sfc_render$O(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcListItemContentTitle = /* @__PURE__ */ _export_sfc(_sfc_main$Q, [["render", _sfc_render$O]]);
BcListItemContentTitle.install = (Vue) => {
  Vue.component(BcListItemContentTitle.name, BcListItemContentTitle);
};
const _sfc_main$P = {
  name: "BcListItemIcon",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("list-item-icon")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.padding
      ];
    }
  },
  props: {
    padding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    }
  }
};
function _sfc_render$N(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  return openBlock(), createBlock(_component_bc_table_layout_cell, {
    role: "none",
    "x-align": "center",
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcListItemIcon = /* @__PURE__ */ _export_sfc(_sfc_main$P, [["render", _sfc_render$N]]);
BcListItemIcon.install = (Vue) => {
  Vue.component(BcListItemIcon.name, BcListItemIcon);
};
const DEFAULT_LABELS$f = {
  loading: "Loading"
};
const _sfc_main$O = {
  name: "BcLoadingOverlay",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("loading-overlay")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$f,
        ...this.labels
      };
    },
    style() {
      return {
        zIndex: this.zIndex
      };
    },
    spinnerCssClasses() {
      return [
        "animate-spin",
        "line-height-screen"
      ];
    },
    componentCssClasses() {
      return [
        this.baseCss,
        "fixed",
        "top-0",
        "right-0",
        "bottom-0",
        "w-screen",
        "h-screen",
        "left-0",
        "select-none",
        "cursor-wait",
        "text-center",
        this.makeFontSize(this.size),
        this.visible ? null : ["invisible", "pointer-events-none"]
      ];
    }
  },
  props: {
    icon: {
      type: String,
      default: "loading"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    size: {
      type: String,
      default: "3xl"
    },
    visible: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 1100
    }
  }
};
const _hoisted_1$o = ["textContent"];
function _sfc_render$M(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    role: "status",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.style)
  }, {
    default: withCtx(() => [
      $props.visible ? (openBlock(), createElementBlock("span", {
        key: 0,
        class: normalizeClass(["sr-only"]),
        textContent: toDisplayString($options.currentLabels.loading)
      }, null, 8, _hoisted_1$o)) : createCommentVNode("", true),
      createVNode(_component_bc_icon, {
        name: $props.icon,
        provider: $props.iconProvider,
        class: normalizeClass($options.spinnerCssClasses)
      }, null, 8, ["name", "provider", "class"])
    ]),
    _: 1
  }, 8, ["class", "style"]);
}
const BcLoadingOverlay = /* @__PURE__ */ _export_sfc(_sfc_main$O, [["render", _sfc_render$M]]);
BcLoadingOverlay.install = (Vue) => {
  Vue.component(BcLoadingOverlay.name, BcLoadingOverlay);
};
const _sfc_main$N = {
  name: "BcLoremIpsum",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("lorem-ipsum"),
      paragraphs: [
        `Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et
        dolore magna aliqua. <a href="#" class="underline">Ut enim ad minim</a> veniam, quis nostrud exercitation
        ullamco laboris nisi ut aliquip ex ea commodo consequat.`,
        `Sed ut <a href="#" class="underline">perspiciatis</a> unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem
        aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
        Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni
        dolores eos qui ratione voluptatem sequi nesciunt.`,
        `Neque porro <a href="#" class="underline">quisquam est</a>, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit, sed quia non
        numquam eius modi tempora incidunt ut labore et dolore magnam aliquam quaerat voluptatem.`,
        `Ut enim ad minima <a href="#" class="underline">veniam</a>, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid
        ex ea commodi consequatur? Quis autem vel eum iure <a href="#" class="underline">reprehenderit</a> qui in ea voluptate velit esse quam
        nihil molestiae consequatur, <a href="#" class="underline">vel illum</a> qui dolorem eum fugiat quo voluptas nulla pariatur?`,
        `At vero eos et <a href="#" class="underline">accusamus</a> et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque
        corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident`,
        `Et harum quidem rerum facilis est et expedita <a href="#" class="underline">distinctio</a>. Nam libero tempore,
        cum soluta nobis est eligendi optio
        cumque nihil <a href="#" class="underline">impedit quo minus</a> id quod maxime placeat facere possimus, omnis voluptas assumenda
        est, omnis dolor repellendus.`
      ]
    };
  },
  props: {
    repeats: {
      type: Number,
      default: 1
    },
    tag: {
      type: String,
      default: "p"
    },
    fontSize: {
      type: String,
      default: "sm"
    },
    itemsMargin: {
      type: Array,
      default() {
        return ["mb-2"];
      }
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        `text-${this.fontSize}`
      ];
    }
  },
  methods: {
    item() {
      const paragraphs = this.paragraphs;
      return paragraphs[Math.floor(Math.random() * paragraphs.length)];
    }
  }
};
function _sfc_render$L(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      (openBlock(true), createElementBlock(Fragment, null, renderList($props.repeats, (repeat) => {
        return openBlock(), createBlock(_component_bc_container, {
          tag: $props.tag,
          key: repeat,
          class: normalizeClass($props.itemsMargin),
          innerHTML: $options.item()
        }, null, 8, ["tag", "class", "innerHTML"]);
      }), 128))
    ]),
    _: 1
  }, 8, ["class"]);
}
const BcLoremIpsum = /* @__PURE__ */ _export_sfc(_sfc_main$N, [["render", _sfc_render$L]]);
BcLoremIpsum.install = (Vue) => {
  Vue.component(BcLoremIpsum.name, BcLoremIpsum);
};
const _sfc_main$M = {
  name: "BcMeterGroup",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-meter-group-${this.uuid()}`,
      items: [],
      baseCss: this.componentBaseCss("meter-group")
    };
  },
  computed: {
    ifLabels() {
      return this.items.filter((item) => item.label).length;
    },
    componentCssClasses() {
      return [
        this.baseCss
      ];
    },
    componentStyle() {
      return {
        height: this.height
      };
    },
    trackCssClasses() {
      return [
        `${this.baseCss}-track`,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        this.clickable ? "cursor-pointer" : null,
        "overflow-hidden",
        "white-space-nowrap"
      ];
    },
    labelsListCssClasses() {
      return [
        this.makeFontSize(this.meterLabelSize),
        "inline-list",
        "align-middle",
        "truncate"
      ];
    }
  },
  props: {
    clickable: {
      type: Boolean
    },
    height: {
      type: String,
      default: "6px"
    },
    hint: {
      type: String
    },
    elevation: {
      type: String,
      default: "none"
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    meterLabelSize: {
      type: String,
      default: "sm"
    },
    roundness: {
      type: String,
      default: "full"
    }
  },
  mounted() {
    this.init();
  },
  methods: {
    // the props of the <bc-meter-group-item>s, written out or from v-for/<template> (fragments), comments skipped
    init() {
      const collect = (vnodes) => vnodes.reduce((items, vnode) => {
        if (vnode.type === Fragment && Array.isArray(vnode.children)) {
          return items.concat(collect(vnode.children));
        }
        return vnode.type && vnode.type.name === "BcMeterGroupItem" ? items.concat(vnode) : items;
      }, []);
      if (this.$slots.default) {
        collect(this.$slots.default()).forEach((child) => {
          this.items.push(child.props || {});
        });
      }
    },
    labelsCssClasses(labelType) {
      return [
        labelType === "label" ? ["mb-1", "align-left"] : ["mt-1", "align-right"],
        this.labelsUppercase ? "uppercase" : null
      ];
    }
  }
};
const _hoisted_1$n = {
  class: /* @__PURE__ */ normalizeClass(["align-middle", "inline-block", "py-1"])
};
function _sfc_render$K(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $props.label ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 0,
        id: `${$data.id}-label`,
        text: $props.label,
        class: normalizeClass($options.labelsCssClasses("label"))
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true),
      createVNode(_component_bc_container, {
        role: "group",
        "aria-labelledby": $props.label ? `${$data.id}-label` : null,
        style: normalizeStyle($options.componentStyle),
        class: normalizeClass($options.trackCssClasses),
        wrap: false
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "default")
        ]),
        _: 3
      }, 8, ["aria-labelledby", "style", "class"]),
      $options.ifLabels ? (openBlock(), createElementBlock("ul", {
        key: 1,
        class: normalizeClass($options.labelsListCssClasses)
      }, [
        (openBlock(true), createElementBlock(Fragment, null, renderList($data.items, (item) => {
          return openBlock(), createElementBlock("li", _hoisted_1$n, [
            renderSlot(_ctx.$slots, "label", { data: item })
          ]);
        }), 256))
      ], 2)) : createCommentVNode("", true),
      $props.hint ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 2,
        text: $props.hint,
        class: normalizeClass($options.labelsCssClasses("hint"))
      }, null, 8, ["text", "class"])) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcMeterGroup = /* @__PURE__ */ _export_sfc(_sfc_main$M, [["render", _sfc_render$K]]);
BcMeterGroup.install = (Vue) => {
  Vue.component(BcMeterGroup.name, BcMeterGroup);
};
const _sfc_main$L = {
  name: "BcMeterGroupItem",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("meter-group-item")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        "align-top"
      ];
    },
    componentStyle() {
      return {
        width: this.value,
        height: "inherit",
        background: `linear-gradient(to right, ${this.color.join(",")})`
      };
    }
  },
  emits: [
    "item-click"
  ],
  props: {
    color: {
      type: Array,
      default() {
        return [
          "#ababab"
        ];
      }
    },
    icon: {
      type: String
    },
    label: {
      type: String
    },
    value: {
      type: String,
      required: true
    }
  },
  methods: {
    onLabelClick() {
      this.$emit("item-click", {
        color: this.color,
        icon: this.icon,
        label: this.label,
        value: this.value
      });
    }
  }
};
function _sfc_render$J(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    role: "meter",
    "aria-valuemin": "0",
    "aria-valuemax": "100",
    "aria-valuenow": parseFloat($props.value) || 0,
    "aria-valuetext": $props.value,
    "aria-label": $props.label,
    onClick: $options.onLabelClick,
    title: $props.value,
    display: "inline-block",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, null, 8, ["aria-valuenow", "aria-valuetext", "aria-label", "onClick", "title", "class", "style"]);
}
const BcMeterGroupItem = /* @__PURE__ */ _export_sfc(_sfc_main$L, [["render", _sfc_render$J]]);
BcMeterGroupItem.install = (Vue) => {
  Vue.component(BcMeterGroupItem.name, BcMeterGroupItem);
};
const _sfc_main$K = {
  name: "BcMultilineEllipsis",
  mixins: [
    methods
  ],
  data() {
    return {
      clamp: null,
      baseCss: this.componentBaseCss("multiline-ellipsis")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        "overflow-hidden",
        "white-space-normal",
        "text-overflow-ellipsis"
      ];
    },
    componentStyle() {
      return {
        lineClamp: this.lineClamp
      };
    }
  },
  props: {
    lineClamp: {
      type: Number
    },
    tag: {
      type: String,
      default: "p"
    }
  }
};
function _sfc_render$I(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    tag: $props.tag,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["tag", "class", "style"]);
}
const BcMultilineEllipsis = /* @__PURE__ */ _export_sfc(_sfc_main$K, [["render", _sfc_render$I]]);
BcMultilineEllipsis.install = (Vue) => {
  Vue.component(BcMultilineEllipsis.name, BcMultilineEllipsis);
};
const _sfc_main$J = {
  name: "BcNavigatorOnline",
  data() {
    return {
      online: null
    };
  },
  emits: [
    "change"
  ],
  watch: {
    online() {
      this.$emit("change", {
        online: this.online
      });
    }
  },
  render() {
    return null;
  },
  mounted() {
    window.addEventListener("online", this.setOnline);
    window.addEventListener("offline", this.setOffline);
    this.online = navigator.onLine;
  },
  unmounted() {
    window.removeEventListener("online", this.setOnline);
    window.removeEventListener("offline", this.setOffline);
  },
  methods: {
    setOnline() {
      this.online = true;
    },
    setOffline() {
      this.online = false;
    }
  }
};
_sfc_main$J.install = (Vue) => {
  Vue.component(_sfc_main$J.name, _sfc_main$J);
};
const _sfc_main$I = {
  name: "BcNotification",
  mixins: [
    methods
  ],
  data() {
    return {
      notifications: [],
      baseCss: this.componentBaseCss("notification")
    };
  },
  computed: {
    componentCssClasses() {
      const right = this.right;
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.bottom ? "flex-column-reverse" : "justify-content-start",
        this.padding,
        this.notifications.length ? null : "hidden",
        right ? "right-0" : "left-0",
        right ? `${baseCss}-right` : `${baseCss}-left`,
        "fixed",
        "h-device",
        "top-0",
        "flex",
        "flex-column",
        "pointer-events-none",
        "overflow-auto"
      ];
    },
    componentStyle() {
      return {
        width: this.width,
        zIndex: this.zIndex
      };
    },
    alertCssClasses() {
      return [
        this.margin,
        "pointer-events-all",
        "transition-all",
        "transition-duration-300",
        "transition-ease-in-out"
      ];
    }
  },
  props: {
    bottom: {
      type: Boolean,
      default: true
    },
    elevation: {
      type: String,
      default: "xl"
    },
    margin: {
      type: Array,
      default: ["my-2"]
    },
    padding: {
      type: Array,
      default: ["px-3", "py-2"]
    },
    right: {
      type: Boolean,
      default: true
    },
    width: {
      type: String,
      default: "320px"
    },
    zIndex: {
      type: Number,
      default: 1e3
    }
  },
  created() {
    this.bind();
  },
  methods: {
    bind() {
      this.$emitter.on("bc-notification", (data) => {
        data.id = `bc-notification-${this.uuid()}`;
        if (data.autoCloseDelay) {
          data.timer = this.sleep(data.autoCloseDelay).then(() => {
            this.dismissNotification(data.id);
          });
        }
        this.notifications.push(data);
      });
    },
    dismissNotification(id) {
      const node = this.getNotificationNodeById(id);
      if (node) {
        node.classList.add(`${this.baseCss}-dismissed`);
      }
      this.sleep(150).then(() => {
        this.getNotificationDataById(id).visible = false;
      });
    },
    getNotificationDataById(id) {
      return this.notifications.find((notification) => notification.id === id);
    },
    getNotificationNodeById(id) {
      return this.$el.querySelector(`[data-notification-id="${id}"]`);
    },
    onNotificationClick(notification) {
      if (notification.click) {
        notification.click();
      }
    }
  }
};
function _sfc_render$H(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_heading = resolveComponent("bc-heading");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  const _component_bc_alert = resolveComponent("bc-alert");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      (openBlock(true), createElementBlock(Fragment, null, renderList($data.notifications, (notification, index) => {
        return openBlock(), createBlock(_component_bc_alert, {
          visible: notification.visible,
          "onUpdate:visible": ($event) => notification.visible = $event,
          onClick: ($event) => $options.onNotificationClick(notification),
          "data-notification-id": notification.id,
          class: normalizeClass($options.alertCssClasses),
          color: notification.color || "primary",
          variant: notification.variant || "solid",
          dismissible: notification.dismissible,
          icon: notification.icon,
          elevation: $props.elevation
        }, {
          default: withCtx(() => [
            notification.title ? (openBlock(), createBlock(_component_bc_heading, {
              key: 0,
              "font-size": "sm",
              divider: false,
              margin: ["mb-1"]
            }, {
              default: withCtx(() => [
                createTextVNode(toDisplayString(notification.title), 1)
              ]),
              _: 2
            }, 1024)) : createCommentVNode("", true),
            notification.text ? (openBlock(), createBlock(_component_bc_container, {
              key: 1,
              textContent: toDisplayString(notification.text)
            }, null, 8, ["textContent"])) : createCommentVNode("", true),
            createVNode(_component_bc_reactive_style, null, {
              default: withCtx(() => [
                createTextVNode(" .bc-notification.bc-notification-" + toDisplayString($props.right ? "right" : "left") + ' .bc-alert[data-notification-id="' + toDisplayString(notification.id) + '"].bc-notification-dismissed { opacity: 0; transform: translateX(' + toDisplayString($props.right ? parseInt($props.width, 10) : parseInt($props.width, 10) * -1) + "px); } ", 1)
              ]),
              _: 2
            }, 1024)
          ]),
          _: 2
        }, 1032, ["visible", "onUpdate:visible", "onClick", "data-notification-id", "class", "color", "variant", "dismissible", "icon", "elevation"]);
      }), 256))
    ]),
    _: 1
  }, 8, ["class", "style"]);
}
const BcNotification = /* @__PURE__ */ _export_sfc(_sfc_main$I, [["render", _sfc_render$H]]);
BcNotification.install = (Vue) => {
  Vue.component(BcNotification.name, BcNotification);
};
const CHARACTER_PATTERNS = {
  numeric: /^[0-9]$/,
  alpha: /^[a-zA-Z]$/,
  alphanumeric: /^[a-zA-Z0-9]$/,
  any: /^\S$/
};
const _sfc_main$H = {
  name: "BcOtpInput",
  mixins: [
    methods
  ],
  data() {
    return {
      // own copy of value, one character per field: the prop is never mutated
      digits: this.makeDigits(this.value),
      // indexes of the fields where a character that isn't allowed was typed or pasted, shown in the error state
      // until the field gets a valid character, is cleared or loses the focus
      invalidFields: [],
      id: `bc-otp-input-${this.uuid()}`,
      baseCss: this.componentBaseCss("otp-input")
    };
  },
  computed: {
    // a RegExp is used as it is, a name picks one of CHARACTER_PATTERNS (unknown names accept anything)
    characterPattern() {
      if (this.characters instanceof RegExp) {
        return this.characters;
      }
      return CHARACTER_PATTERNS[this.characters] || CHARACTER_PATTERNS.any;
    },
    // px-1 lines the labels up with the fields, which have a margin of m-1
    labelsCssClasses() {
      return [
        "px-1",
        this.labelsUppercase ? "uppercase" : null,
        this.error || this.invalidFields.length ? `${this.baseCss}-error` : null
      ];
    },
    // positions after which a separator is drawn, only between two fields
    separatorPositions() {
      return this.separators.filter((position) => position >= 1 && position < this.length);
    },
    separatorCssClasses() {
      return [
        `${this.baseCss}-separator`,
        this.makeFontSize(this.fontSize),
        "inline-block",
        "align-middle",
        "select-none",
        "px-1"
      ];
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null
      ];
    }
  },
  emits: [
    "update:value",
    "complete"
  ],
  watch: {
    value(value) {
      this.digits = this.makeDigits(value);
    },
    length() {
      this.digits = this.makeDigits(this.digits);
      this.invalidFields = this.invalidFields.filter((index) => index < this.length);
    }
  },
  props: {
    autofocus: {
      type: Boolean,
      default: false
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    characters: {
      type: [
        String,
        RegExp
      ],
      default: "numeric"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    fieldLabel: {
      type: String,
      default: "Character {index} of {length}"
    },
    hint: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    length: {
      type: Number,
      default: 4
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    mask: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: "○"
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "sm"
    },
    fontSize: {
      type: String,
      default: "sm"
    },
    separator: {
      type: String,
      default: "–"
    },
    separators: {
      type: Array,
      default() {
        return [];
      }
    },
    size: {
      type: String,
      default: "48px"
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    value: {
      type: Array,
      default() {
        return [];
      }
    }
  },
  created() {
    this.fieldRefs = [];
  },
  mounted() {
    this.setInputAttributes();
    if (this.autofocus) {
      this.focus();
    }
  },
  updated() {
    this.setInputAttributes();
  },
  methods: {
    // public: focuses a field, the first one by default
    focus(index = 0) {
      this.focusField(index);
    },
    // public: empties every field, e.g. after a wrong code, and focuses the first one
    clear() {
      this.invalidFields = [];
      this.setDigits(0, Array.from({ length: this.length }, () => ""));
      this.focusField(0);
    },
    // bc-text-field has no props for these: the numeric keyboard on phones for numeric codes, the browser's
    // one-time-code autofill (e.g. from an SMS) on the first field, and what screen readers announce for each field
    setInputAttributes() {
      const describedBy = [
        this.label ? `${this.id}-label` : null,
        this.hint ? `${this.id}-hint` : null
      ].filter(Boolean).join(" ");
      Array.from({ length: this.length }).forEach((item, index) => {
        const input = this.getInput(index);
        if (input) {
          input.setAttribute("inputmode", this.characters === "numeric" ? "numeric" : "text");
          input.setAttribute("autocomplete", index === 0 ? "one-time-code" : "off");
          input.readOnly = this.readonly;
          input.setAttribute("aria-label", this.fieldLabel.replace("{index}", index + 1).replace("{length}", this.length));
          if (describedBy) {
            input.setAttribute("aria-describedby", describedBy);
          } else {
            input.removeAttribute("aria-describedby");
          }
        }
      });
    },
    // uppercase is applied before the check, so e.g. /^[A-Z]$/ also accepts a typed "a"
    normalize(character) {
      return this.uppercase ? character.toUpperCase() : character;
    },
    isAllowed(character) {
      this.characterPattern.lastIndex = 0;
      return this.characterPattern.test(character);
    },
    makeDigits(value) {
      return Array.from({ length: this.length }, (item, index) => value?.[index] || "");
    },
    setFieldRef(index, field) {
      this.fieldRefs[index] = field;
    },
    getInput(index) {
      return this.fieldRefs[index]?.$refs.input;
    },
    focusField(index) {
      const input = this.getInput(Math.max(0, Math.min(index, this.length - 1)));
      if (input) {
        input.focus();
        input.select();
      }
    },
    selectField(index) {
      this.getInput(index)?.select();
    },
    onInput(index, text) {
      if (this.readonly) {
        this.restoreField(index);
        return;
      }
      if (text.length > 1) {
        const previous = this.digits[index];
        this.fill(index, previous && text.startsWith(previous) ? text.slice(previous.length) : text);
        return;
      }
      const character = this.normalize(text);
      if (character && !this.isAllowed(character)) {
        this.refuseInput(index);
        return;
      }
      this.setDigits(index, [character]);
      if (text && index < this.length - 1) {
        this.focusField(index + 1);
      }
    },
    onKeyDown(index, event) {
      if (this.readonly && ["Backspace", "Delete"].includes(event.key)) {
        return;
      }
      if (event.key === "Backspace" && !this.digits[index] && index > 0) {
        event.preventDefault();
        this.setDigits(index - 1, [""]);
        this.focusField(index - 1);
        return;
      }
      if (event.key === "Delete") {
        event.preventDefault();
        if (this.digits[index]) {
          this.setDigits(index, [""]);
        }
        return;
      }
      const targets = {
        ArrowLeft: index - 1,
        ArrowRight: index + 1,
        Home: 0,
        End: this.length - 1
      };
      if (event.key in targets) {
        event.preventDefault();
        this.focusField(targets[event.key]);
      }
    },
    onPaste(index, event) {
      event.preventDefault();
      if (this.readonly) {
        return;
      }
      this.fill(index, event.clipboardData?.getData("text") || "");
    },
    // spreads text over the fields from index on, keeping only the allowed characters, so a pasted "123 456",
    // "123-456" or "Your code: 123456" fills the fields with the digits
    fill(index, text) {
      const characters = text.split("").map((character) => this.normalize(character)).filter((character) => this.isAllowed(character)).slice(0, this.length - index);
      if (!characters.length) {
        this.refuseInput(index);
        return;
      }
      this.setDigits(index, characters);
      this.focusField(index + characters.length);
    },
    // the field shows what was typed even when it is refused, so put its own character back
    restoreField(index) {
      const input = this.getInput(index);
      if (input) {
        input.value = this.digits[index];
      }
    },
    refuseInput(index) {
      this.restoreField(index);
      this.setInvalid(index, true);
    },
    setInvalid(index, invalid) {
      const others = this.invalidFields.filter((item) => item !== index);
      this.invalidFields = invalid ? [...others, index] : others;
    },
    setDigits(index, characters) {
      const digits = [...this.digits];
      characters.forEach((character, offset) => {
        digits[index + offset] = character;
        this.setInvalid(index + offset, false);
        const input = this.getInput(index + offset);
        if (input && input.value !== character) {
          input.value = character;
        }
      });
      this.digits = digits;
      this.$emit("update:value", [...digits]);
      if (digits.every((digit) => digit)) {
        this.$emit("complete", digits.join(""));
      }
    }
  }
};
function _sfc_render$G(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert || $props.disabled
  }, {
    default: withCtx(() => [
      $props.label ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 0,
        id: `${$data.id}-label`,
        text: $props.label,
        class: normalizeClass([`${$data.baseCss}-label`, "text-left", $options.labelsCssClasses])
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true),
      (openBlock(true), createElementBlock(Fragment, null, renderList($props.length, (item, index) => {
        return openBlock(), createElementBlock(Fragment, { key: index }, [
          createVNode(_component_bc_text_field, {
            ref_for: true,
            ref: (field) => $options.setFieldRef(index, field),
            value: $data.digits[index],
            disabled: $props.disabled,
            class: normalizeClass(["m-1"]),
            block: false,
            style: normalizeStyle({ width: $props.size }),
            type: $props.mask ? "password" : "text",
            size: $props.fontSize,
            placeholder: $props.placeholder,
            roundness: $props.roundness,
            "border-width": $props.borderWidth,
            error: $props.error || $data.invalidFields.includes(index),
            "onUpdate:value": ($event) => $options.onInput(index, $event),
            onKeydown: ($event) => $options.onKeyDown(index, $event),
            onPaste: ($event) => $options.onPaste(index, $event),
            onFocusin: ($event) => $options.selectField(index),
            onFocusout: ($event) => $options.setInvalid(index, false)
          }, null, 8, ["value", "disabled", "style", "type", "size", "placeholder", "roundness", "border-width", "error", "onUpdate:value", "onKeydown", "onPaste", "onFocusin", "onFocusout"]),
          $options.separatorPositions.includes(index + 1) ? (openBlock(), createElementBlock("span", {
            key: 0,
            class: normalizeClass($options.separatorCssClasses),
            "aria-hidden": "true"
          }, [
            renderSlot(_ctx.$slots, "separator", {
              index: index + 1
            }, () => [
              createTextVNode(toDisplayString($props.separator), 1)
            ])
          ], 2)) : createCommentVNode("", true)
        ], 64);
      }), 128)),
      $props.hint ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 1,
        id: `${$data.id}-hint`,
        text: $props.hint,
        class: normalizeClass([`${$data.baseCss}-hint`, "text-right", $options.labelsCssClasses])
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["class", "inert"]);
}
const BcOtpInput = /* @__PURE__ */ _export_sfc(_sfc_main$H, [["render", _sfc_render$G]]);
BcOtpInput.install = (Vue) => {
  Vue.component(BcOtpInput.name, BcOtpInput);
};
const PLACEMENTS = [
  "top",
  "top-start",
  "top-end",
  "right",
  "right-start",
  "right-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end"
];
const OPPOSITE_SIDES = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left"
};
const VIEWPORT_MARGIN = 8;
const DIALOG_SIZE = 0.9;
const _sfc_main$G = {
  name: "BcPopover",
  // attributes (e.g. class) go to the panel, not to the activator
  inheritAttrs: false,
  mixins: [
    methods
  ],
  provide() {
    return {
      bcPopoverParent: {
        register: (child) => this.children.push(child),
        unregister: (child) => {
          this.children = this.children.filter((item) => item !== child);
        }
      }
    };
  },
  inject: {
    bcPopoverParent: {
      default: null
    }
  },
  data() {
    return {
      baseCss: this.componentBaseCss("popover"),
      id: `bc-popover-${this.uuid()}`,
      isVisible: this.visible,
      rendered: this.visible,
      positioned: false,
      // match-anchor-width: the anchor's width, as the panel's min-width
      anchorWidth: null,
      // the anchor's center, relative to the panel's top left corner (for arrows: --bc-popover-anchor-x/-y)
      anchorCenter: { x: 0, y: 0 },
      top: 0,
      left: 0,
      currentPlacement: this.placement,
      // dialog-below: the viewport is narrower, the panel is shown as a centered dialog
      isDialog: false,
      // the dialog's largest size in px, from the visible viewport: { width, height }
      dialogSize: null,
      children: [],
      openTimeout: null,
      closeTimeout: null,
      frame: null,
      resizeObserver: null,
      triggerElement: null
    };
  },
  emits: [
    "update:visible"
  ],
  watch: {
    visible(value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false);
      }
    },
    disabled(value) {
      if (value) {
        this.close();
      }
    },
    trigger() {
      this.bindTrigger();
    },
    anchor() {
      this.bindTrigger();
      this.updatePosition();
    },
    placement(value) {
      this.currentPlacement = value;
      this.updatePosition();
    },
    offset() {
      this.updatePosition();
    },
    flip() {
      this.updatePosition();
    },
    matchAnchorWidth() {
      this.updatePosition();
    }
  },
  computed: {
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        `${baseCss}-${this.currentPlacement.split("-")[0]}`,
        this.isDialog ? `${baseCss}-dialog` : null,
        "fixed",
        "overflow-auto",
        "outline-none"
      ];
    },
    backdropCssClasses() {
      return [
        `${this.baseCss}-backdrop`,
        "fixed",
        "top-0",
        "right-0",
        "bottom-0",
        "left-0"
      ];
    },
    activatorCssClasses() {
      return [
        `${this.baseCss}-activator`,
        "max-w-full"
      ];
    },
    dialogWidth() {
      return this.dialogSize ? `${this.dialogSize.width}px` : `${DIALOG_SIZE * 100}vw`;
    },
    dialogHeight() {
      return this.dialogSize ? `${this.dialogSize.height}px` : `${DIALOG_SIZE * 100}dvh`;
    },
    componentStyle() {
      const isDialog = this.isDialog;
      return {
        top: `${this.top}px`,
        left: `${this.left}px`,
        width: isDialog ? this.dialogWidth : this.width,
        minWidth: isDialog ? null : this.anchorWidth,
        "--bc-popover-anchor-x": `${this.anchorCenter.x}px`,
        "--bc-popover-anchor-y": `${this.anchorCenter.y}px`,
        maxWidth: isDialog ? this.dialogWidth : this.maxWidth,
        maxHeight: isDialog ? this.dialogHeight : this.maxHeight,
        zIndex: this.zIndex,
        // measured at its real size first, shown once it is in place
        visibility: this.positioned ? null : "hidden"
      };
    },
    // to v-bind on the element that opens the popover (e.g. a button), for screen readers
    activatorAttrs() {
      return {
        "aria-haspopup": "dialog",
        "aria-expanded": this.isVisible ? "true" : "false",
        "aria-controls": this.id
      };
    }
  },
  props: {
    anchor: {
      type: null
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    closeDelay: {
      type: Number,
      default: 150
    },
    closeOnClickOutside: {
      type: Boolean,
      default: true
    },
    closeOnEscape: {
      type: Boolean,
      default: true
    },
    dialogBelow: {
      type: Number,
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "xl"
    },
    flip: {
      type: Boolean,
      default: true
    },
    matchAnchorWidth: {
      type: Boolean,
      default: false
    },
    maxHeight: {
      type: String
    },
    maxWidth: {
      type: String
    },
    offset: {
      type: Number,
      default: 8
    },
    openDelay: {
      type: Number,
      default: 0
    },
    placement: {
      type: String,
      default: "bottom-start",
      validator: (value) => PLACEMENTS.includes(value)
    },
    roundness: {
      type: String,
      default: "lg"
    },
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: ".bc-app"
    },
    trigger: {
      type: String,
      default: "click",
      validator: (value) => ["click", "hover", "focus", "manual"].includes(value)
    },
    visible: {
      type: Boolean,
      default: false
    },
    width: {
      type: String
    },
    zIndex: {
      type: Number,
      default: 1100
    }
  },
  mounted() {
    if (this.bcPopoverParent) {
      this.bcPopoverParent.register(this);
    }
    this.bindTrigger();
    if (this.isVisible) {
      this.onOpened();
    }
  },
  beforeUnmount() {
    if (this.bcPopoverParent) {
      this.bcPopoverParent.unregister(this);
    }
    this.unbindTrigger();
    this.onClosed();
    clearTimeout(this.openTimeout);
    clearTimeout(this.closeTimeout);
  },
  methods: {
    open() {
      this.setVisible(true);
    },
    close() {
      this.setVisible(false);
    },
    toggle() {
      this.setVisible(!this.isVisible);
    },
    setVisible(value, emit = true) {
      clearTimeout(this.openTimeout);
      clearTimeout(this.closeTimeout);
      if (value && this.disabled) {
        return;
      }
      if (value === this.isVisible) {
        return;
      }
      this.isVisible = value;
      if (emit) {
        this.$emit("update:visible", value);
      }
      if (value) {
        this.onOpened();
      } else {
        this.onClosed();
        this.children.forEach((child) => child.close());
      }
    },
    onOpened() {
      this.rendered = true;
      this.positioned = false;
      this.isDialog = this.viewportIsNarrow();
      this.currentPlacement = this.placement;
      this.$nextTick(() => {
        this.$nextTick(() => {
          if (!this.isVisible) {
            return;
          }
          this.updatePosition();
          this.positioned = true;
          const panel = this.getPanelElement();
          if (panel && this.trigger === "click" && !panel.contains(document.activeElement)) {
            panel.focus({ preventScroll: true });
          }
          this.resizeObserver = new ResizeObserver(() => this.schedulePositionUpdate());
          if (panel) {
            this.resizeObserver.observe(panel);
          }
          const anchor = this.getAnchorElement();
          if (anchor) {
            this.resizeObserver.observe(anchor);
          }
        });
      });
      window.addEventListener("scroll", this.schedulePositionUpdate, { capture: true, passive: true });
      window.addEventListener("resize", this.schedulePositionUpdate, { passive: true });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", this.schedulePositionUpdate, { passive: true });
        window.visualViewport.addEventListener("scroll", this.schedulePositionUpdate, { passive: true });
      }
      document.addEventListener("pointerdown", this.onDocumentPointerDown);
      document.addEventListener("keydown", this.onDocumentKeyDown);
    },
    onClosed() {
      window.removeEventListener("scroll", this.schedulePositionUpdate, { capture: true });
      window.removeEventListener("resize", this.schedulePositionUpdate);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", this.schedulePositionUpdate);
        window.visualViewport.removeEventListener("scroll", this.schedulePositionUpdate);
      }
      document.removeEventListener("pointerdown", this.onDocumentPointerDown);
      document.removeEventListener("keydown", this.onDocumentKeyDown);
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
        this.resizeObserver = null;
      }
      cancelAnimationFrame(this.frame);
    },
    getPanelElement() {
      const panel = this.$refs.panel;
      return panel ? panel.$el : null;
    },
    // element, component ref or CSS selector; the activator slot's wrapper without one
    getAnchorElement() {
      const anchor = this.anchor;
      if (typeof anchor === "string") {
        return document.querySelector(anchor);
      }
      if (anchor && anchor.$el) {
        return anchor.$el;
      }
      if (anchor instanceof Element) {
        return anchor;
      }
      const activator = this.$refs.activator;
      return activator ? activator.$el : null;
    },
    // the element the trigger events are listened on: the activator, or the anchor without one
    getTriggerElement() {
      const activator = this.$refs.activator;
      return activator ? activator.$el : this.getAnchorElement();
    },
    bindTrigger() {
      this.unbindTrigger();
      const element = this.getTriggerElement();
      if (!element) {
        return;
      }
      this.triggerElement = element;
      switch (this.trigger) {
        case "click":
          element.addEventListener("click", this.toggle);
          break;
        case "hover":
          element.addEventListener("mouseenter", this.onTriggerMouseEnter);
          element.addEventListener("mouseleave", this.onTriggerMouseLeave);
          element.addEventListener("focusin", this.onTriggerMouseEnter);
          element.addEventListener("focusout", this.onFocusOut);
          break;
        case "focus":
          element.addEventListener("focusin", this.open);
          element.addEventListener("focusout", this.onFocusOut);
          break;
      }
    },
    unbindTrigger() {
      const element = this.triggerElement;
      if (!element) {
        return;
      }
      element.removeEventListener("click", this.toggle);
      element.removeEventListener("mouseenter", this.onTriggerMouseEnter);
      element.removeEventListener("mouseleave", this.onTriggerMouseLeave);
      element.removeEventListener("focusin", this.onTriggerMouseEnter);
      element.removeEventListener("focusin", this.open);
      element.removeEventListener("focusout", this.onFocusOut);
      this.triggerElement = null;
    },
    onTriggerMouseEnter() {
      clearTimeout(this.closeTimeout);
      if (this.isVisible) {
        return;
      }
      clearTimeout(this.openTimeout);
      this.openTimeout = setTimeout(() => this.open(), this.openDelay);
    },
    onTriggerMouseLeave() {
      this.scheduleClose();
    },
    onPanelMouseEnter() {
      if (this.trigger === "hover") {
        clearTimeout(this.closeTimeout);
      }
    },
    onPanelMouseLeave() {
      if (this.trigger === "hover") {
        this.scheduleClose();
      }
    },
    // the delay lets the pointer move from the activator to the panel
    scheduleClose() {
      clearTimeout(this.openTimeout);
      clearTimeout(this.closeTimeout);
      this.closeTimeout = setTimeout(() => this.close(), this.closeDelay);
    },
    // hover and focus triggers: stays open while the focus moves between the activator and the panel
    onFocusOut($event) {
      if (!["hover", "focus"].includes(this.trigger)) {
        return;
      }
      const target = $event.relatedTarget;
      if (target && this.containsElement(target)) {
        return;
      }
      if (this.trigger === "hover") {
        this.scheduleClose();
      } else {
        this.close();
      }
    },
    containsElement(element) {
      const panel = this.getPanelElement();
      const trigger = this.getTriggerElement();
      return panel && panel.contains(element) || trigger && trigger.contains(element) || this.children.some((child) => child.containsElement(element));
    },
    onDocumentPointerDown($event) {
      if (!this.closeOnClickOutside || this.containsElement($event.target)) {
        return;
      }
      this.close();
    },
    onDocumentKeyDown($event) {
      if ($event.key !== "Escape" || !this.closeOnEscape || $event.defaultPrevented) {
        return;
      }
      if (this.children.some((child) => child.isVisible)) {
        return;
      }
      const panel = this.getPanelElement();
      const hadFocus = panel && panel.contains(document.activeElement);
      this.close();
      if (hadFocus) {
        this.focusTrigger();
      }
    },
    focusTrigger() {
      const trigger = this.getTriggerElement();
      if (!trigger) {
        return;
      }
      const focusable = trigger.matches("a[href], button, input, select, textarea, [tabindex]") ? trigger : trigger.querySelector('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusable) {
        focusable.focus({ preventScroll: true });
      }
    },
    schedulePositionUpdate() {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.updatePosition());
    },
    viewportIsNarrow() {
      return window.innerWidth < this.dialogBelow;
    },
    updatePosition() {
      const panel = this.getPanelElement();
      const anchor = this.getAnchorElement();
      if (!this.isVisible || !panel || !anchor) {
        return;
      }
      const isDialog = this.viewportIsNarrow();
      if (isDialog !== this.isDialog) {
        this.isDialog = isDialog;
        this.$nextTick(this.updatePosition);
        return;
      }
      if (isDialog) {
        this.anchorWidth = null;
        panel.style.minWidth = "";
        const viewport = window.visualViewport;
        const visible = {
          width: viewport ? viewport.width : window.innerWidth,
          height: viewport ? viewport.height : window.innerHeight,
          left: viewport ? viewport.offsetLeft : 0,
          top: viewport ? viewport.offsetTop : 0
        };
        this.dialogSize = {
          width: Math.round(visible.width * DIALOG_SIZE),
          height: Math.round(visible.height * DIALOG_SIZE)
        };
        panel.style.width = panel.style.maxWidth = this.dialogWidth;
        panel.style.maxHeight = this.dialogHeight;
        this.left = Math.round(visible.left + (visible.width - panel.offsetWidth) / 2);
        this.top = Math.round(visible.top + (visible.height - panel.offsetHeight) / 2);
        return;
      }
      const anchorRect = anchor.getBoundingClientRect();
      const [side, align = "center"] = this.placement.split("-");
      this.anchorWidth = this.matchAnchorWidth && ["top", "bottom"].includes(side) ? `${anchorRect.width}px` : null;
      panel.style.minWidth = this.anchorWidth || "";
      const size = {
        width: panel.offsetWidth,
        height: panel.offsetHeight
      };
      let position = this.computePosition(side, align, anchorRect, size);
      let currentSide = side;
      if (this.flip && this.overflowsSide(side, position, size)) {
        const opposite = OPPOSITE_SIDES[side];
        const flipped = this.computePosition(opposite, align, anchorRect, size);
        if (this.spaceOnSide(opposite, anchorRect) > this.spaceOnSide(side, anchorRect)) {
          position = flipped;
          currentSide = opposite;
        }
      }
      const maxLeft = window.innerWidth - size.width - VIEWPORT_MARGIN;
      const maxTop = window.innerHeight - size.height - VIEWPORT_MARGIN;
      this.left = Math.round(Math.max(VIEWPORT_MARGIN, Math.min(position.left, maxLeft)));
      this.top = Math.round(Math.max(VIEWPORT_MARGIN, Math.min(position.top, maxTop)));
      this.currentPlacement = align === "center" ? currentSide : `${currentSide}-${align}`;
      this.anchorCenter = {
        x: Math.round(anchorRect.left + anchorRect.width / 2 - this.left),
        y: Math.round(anchorRect.top + anchorRect.height / 2 - this.top)
      };
    },
    computePosition(side, align, anchorRect, size) {
      const offset = this.offset;
      const position = {};
      if (side === "top" || side === "bottom") {
        position.top = side === "bottom" ? anchorRect.bottom + offset : anchorRect.top - offset - size.height;
        position.left = this.alignedStart(align, anchorRect.left, anchorRect.width, size.width);
      } else {
        position.left = side === "right" ? anchorRect.right + offset : anchorRect.left - offset - size.width;
        position.top = this.alignedStart(align, anchorRect.top, anchorRect.height, size.height);
      }
      return position;
    },
    alignedStart(align, anchorStart, anchorSize, panelSize) {
      if (align === "start") {
        return anchorStart;
      }
      if (align === "end") {
        return anchorStart + anchorSize - panelSize;
      }
      return anchorStart + (anchorSize - panelSize) / 2;
    },
    overflowsSide(side, position, size) {
      switch (side) {
        case "top":
          return position.top < VIEWPORT_MARGIN;
        case "bottom":
          return position.top + size.height > window.innerHeight - VIEWPORT_MARGIN;
        case "left":
          return position.left < VIEWPORT_MARGIN;
        default:
          return position.left + size.width > window.innerWidth - VIEWPORT_MARGIN;
      }
    },
    spaceOnSide(side, anchorRect) {
      switch (side) {
        case "top":
          return anchorRect.top;
        case "bottom":
          return window.innerHeight - anchorRect.bottom;
        case "left":
          return anchorRect.left;
        default:
          return window.innerWidth - anchorRect.right;
      }
    }
  }
};
function _sfc_render$F(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_card = resolveComponent("bc-card");
  const _directive_scroll_lock = resolveDirective("scroll-lock");
  return openBlock(), createElementBlock(Fragment, null, [
    _ctx.$slots.activator ? (openBlock(), createBlock(_component_bc_container, {
      key: 0,
      ref: "activator",
      tag: "span",
      display: "inline-block",
      class: normalizeClass($options.activatorCssClasses)
    }, {
      default: withCtx(() => [
        renderSlot(_ctx.$slots, "activator", {
          visible: $data.isVisible,
          open: $options.open,
          close: $options.close,
          toggle: $options.toggle,
          attrs: $options.activatorAttrs
        })
      ]),
      _: 3
    }, 8, ["class"])) : createCommentVNode("", true),
    $data.rendered ? (openBlock(), createBlock(Teleport, {
      key: 1,
      to: $props.teleportTo || "body",
      disabled: !$props.teleportTo,
      defer: ""
    }, [
      createVNode(Transition, {
        name: `${$data.baseCss}-backdrop`
      }, {
        default: withCtx(() => [
          $data.isVisible && $data.isDialog ? withDirectives((openBlock(), createBlock(_component_bc_container, {
            key: 0,
            class: normalizeClass($options.backdropCssClasses),
            style: normalizeStyle({ zIndex: $props.zIndex })
          }, null, 8, ["class", "style"])), [
            [_directive_scroll_lock]
          ]) : createCommentVNode("", true)
        ]),
        _: 1
      }, 8, ["name"]),
      createVNode(Transition, { name: $data.baseCss }, {
        default: withCtx(() => [
          $data.isVisible ? (openBlock(), createBlock(_component_bc_card, mergeProps({
            key: 0,
            ref: "panel"
          }, _ctx.$attrs, {
            id: $data.id,
            role: "dialog",
            tabindex: "-1",
            elevation: $props.elevation,
            roundness: $props.roundness,
            "border-width": $props.borderWidth,
            class: $options.componentCssClasses,
            style: $options.componentStyle,
            onMouseenter: $options.onPanelMouseEnter,
            onMouseleave: $options.onPanelMouseLeave,
            onFocusout: $options.onFocusOut
          }), {
            default: withCtx(() => [
              renderSlot(_ctx.$slots, "default", { close: $options.close })
            ]),
            _: 3
          }, 16, ["id", "elevation", "roundness", "border-width", "class", "style", "onMouseenter", "onMouseleave", "onFocusout"])) : createCommentVNode("", true)
        ]),
        _: 3
      }, 8, ["name"])
    ], 8, ["to", "disabled"])) : createCommentVNode("", true)
  ], 64);
}
const BcPopover = /* @__PURE__ */ _export_sfc(_sfc_main$G, [["render", _sfc_render$F]]);
BcPopover.install = (Vue) => {
  Vue.component(BcPopover.name, BcPopover);
};
const DEFAULT_LABELS$e = {
  notIncluded: "Not included"
};
const _sfc_main$F = {
  name: "BcPricingPlan",
  mixins: [
    methods
  ],
  inject: {
    table: {
      from: "bcPricingTable",
      default: null
    }
  },
  data() {
    return {
      id: `bc-pricing-plan-${this.uuid()}`,
      baseCss: this.componentBaseCss("pricing-plan")
    };
  },
  emits: [
    "select"
  ],
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$e,
        ...this.labels
      };
    },
    // the plan's own props win over the table's
    currentColor() {
      return this.color || (this.table ? this.table.color : "primary");
    },
    currentRoundness() {
      return this.roundness || (this.table ? this.table.roundness : "md");
    },
    currentPeriod() {
      return this.period != null ? this.period : this.table ? this.table.currentPeriod : null;
    },
    currentPrice() {
      return this.forPeriod(this.price);
    },
    currentPeriodLabel() {
      return this.forPeriod(this.periodLabel);
    },
    currentPriceNote() {
      return this.forPeriod(this.priceNote);
    },
    // numbers in the locale's currency format (whole amounts without decimals, others with the currency's own, none for
    // e.g. yen), anything else as it is (e.g. 'Custom')
    formattedPrice() {
      const price = this.currentPrice;
      if (typeof price !== "number") {
        return price == null ? "" : String(price);
      }
      try {
        const options = {
          style: "currency",
          currency: this.currency
        };
        if (Number.isInteger(price)) {
          options.minimumFractionDigits = 0;
          options.maximumFractionDigits = 0;
        }
        return new Intl.NumberFormat(this.locale, options).format(price);
      } catch (error) {
        return String(price);
      }
    },
    normalizedFeatures() {
      return this.features.map((feature) => typeof feature === "object" && feature !== null ? { included: feature.included !== false, text: feature.text, hint: feature.hint } : { included: true, text: String(feature) });
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.featured ? `${baseCss}-featured` : null,
        this.disabled ? `${baseCss}-disabled` : null,
        "relative",
        "flex",
        "flex-column",
        "p-4"
      ];
    },
    componentStyle() {
      const color = this.currentColor;
      return {
        "--bc-pricing-plan-accent-light": `var(--bg-${color}-solid)`,
        "--bc-pricing-plan-accent-dark": `var(--bg-${color}-solid-dark)`,
        "--bc-pricing-plan-accent-text-light": `var(--text-${color}-solid)`,
        "--bc-pricing-plan-accent-text-dark": `var(--text-${color}-solid-dark)`
      };
    }
  },
  props: {
    buttonLabel: {
      type: String,
      default: "Get started"
    },
    buttonProps: {
      type: Object,
      default() {
        return {};
      }
    },
    color: {
      type: String
    },
    currency: {
      type: String,
      default: "EUR"
    },
    description: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "none"
    },
    featureIcon: {
      type: String,
      default: "check"
    },
    featureIconExcluded: {
      type: String,
      default: "close"
    },
    featured: {
      type: Boolean,
      default: false
    },
    featuredElevation: {
      type: String,
      default: "lg"
    },
    featuredLabel: {
      type: String,
      default: "Most popular"
    },
    features: {
      type: Array,
      default() {
        return [];
      }
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    locale: {
      type: String
    },
    name: {
      type: String
    },
    period: {
      type: String
    },
    periodLabel: {
      type: [String, Object]
    },
    price: {
      type: [Number, String, Object]
    },
    priceNote: {
      type: [String, Object]
    },
    roundness: {
      type: String
    },
    value: {
      type: [String, Number]
    }
  },
  methods: {
    // a value per period ({ monthly: 9, yearly: 90 }) or one for all
    forPeriod(value) {
      return value !== null && typeof value === "object" ? value[this.currentPeriod] : value;
    },
    select() {
      if (this.disabled) {
        return;
      }
      const payload = {
        value: this.value != null ? this.value : this.name,
        period: this.currentPeriod
      };
      this.$emit("select", payload);
      if (this.table) {
        this.table.onPlanSelect(payload);
      }
    }
  }
};
const _hoisted_1$m = ["id"];
const _hoisted_2$c = {
  key: 0,
  class: /* @__PURE__ */ normalizeClass(["sr-only"])
};
const _hoisted_3$8 = {
  key: 1,
  class: /* @__PURE__ */ normalizeClass(["block", "text-xs", "opacity-60", "mt-1"])
};
function _sfc_render$E(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_card = resolveComponent("bc-card");
  return openBlock(), createBlock(_component_bc_card, {
    tag: "article",
    "aria-labelledby": _ctx.$slots.header ? null : `${$data.id}-name`,
    "aria-label": _ctx.$slots.header ? $props.name : null,
    "aria-describedby": $props.featured ? `${$data.id}-badge` : null,
    elevation: $props.featured ? $props.featuredElevation : $props.elevation,
    roundness: $options.currentRoundness,
    "border-width": $props.featured ? 2 : 1,
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      $props.featured ? (openBlock(), createElementBlock("span", {
        key: 0,
        id: `${$data.id}-badge`,
        class: normalizeClass([`${$data.baseCss}-badge`, "absolute", "text-xs", "font-semibold", "uppercase", "white-space-nowrap"])
      }, [
        renderSlot(_ctx.$slots, "badge", {}, () => [
          createTextVNode(toDisplayString($props.featuredLabel), 1)
        ])
      ], 10, _hoisted_1$m)) : createCommentVNode("", true),
      createVNode(_component_bc_container, {
        class: normalizeClass([`${$data.baseCss}-header`, "mb-3"])
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "header", {}, () => [
            createVNode(_component_bc_container, {
              id: `${$data.id}-name`,
              class: normalizeClass([`${$data.baseCss}-name`, "text-lg", "font-semibold"])
            }, {
              default: withCtx(() => [
                createTextVNode(toDisplayString($props.name), 1)
              ]),
              _: 1
            }, 8, ["id", "class"]),
            $props.description ? (openBlock(), createBlock(_component_bc_container, {
              key: 0,
              class: normalizeClass([`${$data.baseCss}-description`, "text-sm", "opacity-70", "mt-1"])
            }, {
              default: withCtx(() => [
                createTextVNode(toDisplayString($props.description), 1)
              ]),
              _: 1
            }, 8, ["class"])) : createCommentVNode("", true)
          ])
        ]),
        _: 3
      }, 8, ["class"]),
      createVNode(_component_bc_container, {
        class: normalizeClass([`${$data.baseCss}-price`, "mb-4"])
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "price", {
            price: $options.currentPrice,
            formatted: $options.formattedPrice,
            period: $options.currentPeriod
          }, () => [
            createElementVNode("span", {
              class: normalizeClass([`${$data.baseCss}-amount`, "text-2xl", "font-bold", "line-height-1"])
            }, toDisplayString($options.formattedPrice), 3),
            $options.currentPeriodLabel ? (openBlock(), createElementBlock("span", {
              key: 0,
              class: normalizeClass([`${$data.baseCss}-period`, "text-sm", "opacity-70", "ml-1", "white-space-nowrap", "inline-block"])
            }, toDisplayString($options.currentPeriodLabel), 3)) : createCommentVNode("", true),
            $options.currentPriceNote ? (openBlock(), createBlock(_component_bc_container, {
              key: 1,
              class: normalizeClass(["text-xs", "opacity-60", "mt-1"])
            }, {
              default: withCtx(() => [
                createTextVNode(toDisplayString($options.currentPriceNote), 1)
              ]),
              _: 1
            })) : createCommentVNode("", true)
          ])
        ]),
        _: 3
      }, 8, ["class"]),
      createVNode(_component_bc_container, {
        class: normalizeClass([`${$data.baseCss}-features`, "flex-grow-1", "mb-4"])
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "features", { features: $options.normalizedFeatures }, () => [
            $options.normalizedFeatures.length ? (openBlock(), createElementBlock("ul", {
              key: 0,
              role: "list",
              class: normalizeClass([`${$data.baseCss}-feature-list`, "text-sm"])
            }, [
              (openBlock(true), createElementBlock(Fragment, null, renderList($options.normalizedFeatures, (feature, index) => {
                return openBlock(), createElementBlock("li", {
                  key: index,
                  class: normalizeClass([`${$data.baseCss}-feature`, feature.included ? null : `${$data.baseCss}-feature-excluded`, "flex", "mb-2"])
                }, [
                  createVNode(_component_bc_icon, {
                    name: feature.included ? $props.featureIcon : $props.featureIconExcluded,
                    provider: $props.iconProvider,
                    class: normalizeClass([`${$data.baseCss}-feature-icon`, "mr-2"])
                  }, null, 8, ["name", "provider", "class"]),
                  createElementVNode("span", null, [
                    !feature.included ? (openBlock(), createElementBlock("span", _hoisted_2$c, toDisplayString($options.currentLabels.notIncluded) + ": ", 1)) : createCommentVNode("", true),
                    createTextVNode(toDisplayString(feature.text) + " ", 1),
                    feature.hint ? (openBlock(), createElementBlock("span", _hoisted_3$8, toDisplayString(feature.hint), 1)) : createCommentVNode("", true)
                  ])
                ], 2);
              }), 128))
            ], 2)) : createCommentVNode("", true)
          ])
        ]),
        _: 3
      }, 8, ["class"]),
      createVNode(_component_bc_container, {
        class: normalizeClass([`${$data.baseCss}-footer`])
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "footer", { select: $options.select }, () => [
            createVNode(_component_bc_btn, mergeProps({
              block: "",
              color: $options.currentColor,
              variant: $props.featured ? "solid" : "outline",
              roundness: $options.currentRoundness,
              disabled: $props.disabled
            }, $props.buttonProps, { onClick: $options.select }), {
              default: withCtx(() => [
                createTextVNode(toDisplayString($props.buttonLabel), 1)
              ]),
              _: 1
            }, 16, ["color", "variant", "roundness", "disabled", "onClick"])
          ])
        ]),
        _: 3
      }, 8, ["class"])
    ]),
    _: 3
  }, 8, ["aria-labelledby", "aria-label", "aria-describedby", "elevation", "roundness", "border-width", "inert", "class", "style"]);
}
const BcPricingPlan = /* @__PURE__ */ _export_sfc(_sfc_main$F, [["render", _sfc_render$E]]);
BcPricingPlan.install = (Vue) => {
  Vue.component(BcPricingPlan.name, BcPricingPlan);
};
const DEFAULT_LABELS$d = {
  periods: "Billing period"
};
const _sfc_main$E = {
  name: "BcPricingTable",
  mixins: [
    methods
  ],
  // the plans read the period, color and roundness from here, and report their selection
  provide() {
    return {
      bcPricingTable: this
    };
  },
  data() {
    return {
      baseCss: this.componentBaseCss("pricing-table"),
      currentPeriod: this.period != null ? this.period : this.periods[0] ? this.periods[0].value : null
    };
  },
  emits: [
    "select",
    "update:period"
  ],
  watch: {
    period(period) {
      if (period != null) {
        this.currentPeriod = period;
      }
    },
    // a period that no longer exists falls back to the first one (no periods: the plans keep showing the last one)
    periods(periods) {
      if (periods.length && !periods.some((item) => item.value === this.currentPeriod)) {
        this.setPeriod(periods[0].value);
      }
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$d,
        ...this.labels
      };
    },
    // the periods as btn-group buttons; a badge (e.g. a discount) follows the label
    periodButtons() {
      return this.periods.map((item) => ({
        name: item.value,
        label: item.badge ? `${item.label} · ${item.badge}` : item.label
      }));
    },
    componentCssClasses() {
      return [
        this.baseCss
      ];
    },
    componentStyle() {
      return {
        "--bc-pricing-table-gap": `${this.gap}px`,
        "--bc-pricing-table-plan-min-width": `${this.minPlanWidth}px`
      };
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    equalHeight: {
      type: Boolean,
      default: true
    },
    gap: {
      type: Number,
      default: 16
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    minPlanWidth: {
      type: Number,
      default: 200
    },
    period: {
      type: String
    },
    periods: {
      type: Array,
      default() {
        return [];
      }
    },
    periodsVariant: {
      type: String,
      default: "outline"
    },
    roundness: {
      type: String,
      default: "md"
    },
    size: {
      type: String,
      default: "sm"
    }
  },
  methods: {
    setPeriod(period) {
      if (period == null || period === this.currentPeriod) {
        return;
      }
      this.currentPeriod = period;
      this.$emit("update:period", period);
    },
    // called by the plans
    onPlanSelect(payload) {
      this.$emit("select", payload);
    }
  }
};
function _sfc_render$D(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn_group = resolveComponent("bc-btn-group");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      $props.periods.length > 1 ? (openBlock(), createBlock(_component_bc_container, {
        key: 0,
        class: normalizeClass([`${$data.baseCss}-periods`, "flex", "justify-content-center", "mb-3"])
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_btn_group, {
            exclusive: "",
            "aria-label": $options.currentLabels.periods,
            buttons: $options.periodButtons,
            selection: [$data.currentPeriod],
            color: $props.color,
            variant: $props.periodsVariant,
            roundness: $props.roundness,
            size: $props.size,
            disabled: $props.disabled,
            "onUpdate:selection": _cache[0] || (_cache[0] = ($event) => $options.setPeriod($event[0]))
          }, null, 8, ["aria-label", "buttons", "selection", "color", "variant", "roundness", "size", "disabled"])
        ]),
        _: 1
      }, 8, ["class"])) : createCommentVNode("", true),
      createVNode(_component_bc_container, {
        class: normalizeClass([`${$data.baseCss}-plans`, $props.equalHeight ? null : `${$data.baseCss}-plans-start`])
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "default")
        ]),
        _: 3
      }, 8, ["class"])
    ]),
    _: 3
  }, 8, ["inert", "class", "style"]);
}
const BcPricingTable = /* @__PURE__ */ _export_sfc(_sfc_main$E, [["render", _sfc_render$D]]);
BcPricingTable.install = (Vue) => {
  Vue.component(BcPricingTable.name, BcPricingTable);
};
const DEFAULT_LABELS$c = {
  refreshing: "Refreshing…"
};
const RESISTANCE = 0.5;
const MOUSE_THRESHOLD = 6;
const OVERSCROLL_STOPS = ["contain", "none"];
const canScrollUp = (element) => {
  let node = element instanceof Element ? element : null;
  while (node && node !== document.documentElement && node !== document.body) {
    const style = getComputedStyle(node);
    const scrollable = /(auto|scroll|overlay)/.test(style.overflowY) && node.scrollHeight > node.clientHeight;
    if (scrollable && node.scrollTop > 0) {
      return true;
    }
    if (scrollable && OVERSCROLL_STOPS.includes(style.overscrollBehaviorY)) {
      return false;
    }
    node = node.parentElement;
  }
  const root = document.scrollingElement || document.documentElement;
  return root.scrollTop > 0;
};
const _sfc_main$D = {
  name: "BcPullToRefresh",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("pull-to-refresh"),
      // how far the content is pulled down, in px
      offset: 0,
      // the gesture: { x, y, pulling, mouse } from the press on; pulling once it is claimed as a pull
      pull: null,
      isRefreshing: this.refreshing,
      // the element the touch started on, which keeps receiving its moves
      touchTarget: null
    };
  },
  emits: [
    "refresh",
    "update:refreshing"
  ],
  watch: {
    refreshing(value) {
      if (value && !this.isRefreshing) {
        this.isRefreshing = true;
        this.offset = this.distance;
      } else if (!value && this.isRefreshing) {
        this.finish();
      }
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.pull && this.pull.pulling ? `${this.baseCss}-pulling` : null,
        this.offset > 0 || this.isRefreshing ? `${this.baseCss}-active` : null
      ];
    },
    componentStyle() {
      return {
        "--bc-pull-to-refresh-offset": `${this.offset}px`,
        // the indicator's color once releasing refreshes, from the color's solid background
        "--bc-pull-to-refresh-accent-light": `var(--bg-${this.color}-solid)`,
        "--bc-pull-to-refresh-accent-dark": `var(--bg-${this.color}-solid-dark)`,
        "--bc-pull-to-refresh-progress": this.progress
      };
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$c,
        ...this.labels
      };
    },
    // 0 to 1 on the way to distance
    progress() {
      return Math.min(1, this.offset / this.distance);
    },
    isReady() {
      return this.offset >= this.distance;
    },
    canPull() {
      return !this.disabled && !this.isRefreshing;
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    distance: {
      type: Number,
      default: 80
    },
    elevation: {
      type: String,
      default: "md"
    },
    icon: {
      type: String,
      default: "arrow-down"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    maxDistance: {
      type: Number,
      default: 140
    },
    mousePull: {
      type: Boolean,
      default: false
    },
    refreshing: {
      type: Boolean,
      default: false
    }
  },
  mounted() {
    this.$el.addEventListener("touchstart", this.onTouchStart, { passive: true });
    if (this.isRefreshing) {
      this.offset = this.distance;
    }
  },
  beforeUnmount() {
    this.$el.removeEventListener("touchstart", this.onTouchStart);
    this.unbindTouch();
    this.unbindMouse();
  },
  methods: {
    start(x, y, target, mouse) {
      this.pull = null;
      if (!this.canPull || canScrollUp(target)) {
        return false;
      }
      this.pull = { x, y, pulling: false, mouse };
      return true;
    },
    // returns whether the move belongs to the pull (the caller then stops the browser's own handling)
    move(x, y) {
      const pull = this.pull;
      if (!pull) {
        return false;
      }
      const deltaX = x - pull.x;
      const deltaY = y - pull.y;
      if (!pull.pulling) {
        if (pull.mouse && Math.hypot(deltaX, deltaY) < MOUSE_THRESHOLD) {
          return false;
        }
        if (deltaY <= 0 || Math.abs(deltaX) > deltaY) {
          this.pull = null;
          return false;
        }
        pull.pulling = true;
        pull.y = y;
      }
      this.offset = Math.min(this.maxDistance, Math.max(0, (y - pull.y) * RESISTANCE));
      return true;
    },
    end() {
      const pull = this.pull;
      this.pull = null;
      if (!pull || !pull.pulling) {
        return;
      }
      if (this.offset >= this.distance) {
        this.trigger();
      } else {
        this.offset = 0;
      }
    },
    onTouchStart($event) {
      if ($event.touches.length !== 1) {
        this.pull = null;
        return;
      }
      const touch = $event.touches[0];
      if (this.start(touch.clientX, touch.clientY, $event.target, false)) {
        this.bindTouch($event.target);
      }
    },
    // the rest of a touch goes to the element it started on (as in bc-layout); touchmove isn't passive, so a pull
    // can stop the page from scrolling and the browser's own pull-to-refresh
    bindTouch(target) {
      this.unbindTouch();
      this.touchTarget = target;
      target.addEventListener("touchmove", this.onTouchMove, { passive: false });
      target.addEventListener("touchend", this.onTouchEnd, { passive: true });
      target.addEventListener("touchcancel", this.onTouchEnd, { passive: true });
    },
    unbindTouch() {
      const target = this.touchTarget;
      if (target) {
        target.removeEventListener("touchmove", this.onTouchMove);
        target.removeEventListener("touchend", this.onTouchEnd);
        target.removeEventListener("touchcancel", this.onTouchEnd);
      }
      this.touchTarget = null;
    },
    onTouchMove($event) {
      if ($event.touches.length !== 1) {
        this.pull = null;
        this.offset = 0;
        return;
      }
      const touch = $event.touches[0];
      if (this.move(touch.clientX, touch.clientY) && $event.cancelable) {
        $event.preventDefault();
      }
    },
    onTouchEnd() {
      this.unbindTouch();
      this.end();
    },
    onMouseDown($event) {
      if (!this.mousePull || $event.button !== 0) {
        return;
      }
      if (this.start($event.clientX, $event.clientY, $event.target, true)) {
        window.addEventListener("mousemove", this.onMouseMove);
        window.addEventListener("mouseup", this.onMouseUp);
      }
    },
    unbindMouse() {
      window.removeEventListener("mousemove", this.onMouseMove);
      window.removeEventListener("mouseup", this.onMouseUp);
    },
    onMouseMove($event) {
      if (this.move($event.clientX, $event.clientY)) {
        $event.preventDefault();
        window.getSelection()?.removeAllRanges();
      }
    },
    onMouseUp() {
      const pulled = this.pull && this.pull.pulling;
      this.unbindMouse();
      this.end();
      if (pulled) {
        this.blockClick();
      }
    },
    // the click ending a mouse pull doesn't reach what the pull started on
    blockClick() {
      const block = ($event) => {
        $event.preventDefault();
        $event.stopPropagation();
      };
      window.addEventListener("click", block, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", block, { capture: true }), 0);
    },
    // public: refreshes as if pulled (e.g. from a refresh button)
    trigger() {
      if (this.isRefreshing || this.disabled) {
        return;
      }
      this.isRefreshing = true;
      this.offset = this.distance;
      if (!this.refreshing) {
        this.$emit("update:refreshing", true);
      }
      let called = false;
      this.$emit("refresh", () => {
        if (!called) {
          called = true;
          this.finish();
        }
      });
    },
    // public: ends the refresh (also the done callback, or v-model:refreshing set to false)
    finish() {
      if (!this.isRefreshing) {
        return;
      }
      this.isRefreshing = false;
      this.offset = 0;
      if (this.refreshing) {
        this.$emit("update:refreshing", false);
      }
    }
  }
};
const _hoisted_1$l = ["textContent"];
function _sfc_render$C(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle),
    onMousedown: _cache[0] || (_cache[0] = (...args) => $options.onMouseDown && $options.onMouseDown(...args))
  }, [
    createElementVNode("div", {
      "aria-hidden": "true",
      class: normalizeClass([`${$data.baseCss}-indicator`])
    }, [
      renderSlot(_ctx.$slots, "indicator", {
        progress: $options.progress,
        ready: $options.isReady,
        refreshing: $data.isRefreshing,
        distance: $data.offset
      }, () => [
        createElementVNode("span", {
          class: normalizeClass([`${$data.baseCss}-indicator-circle`, _ctx.makeElevation($props.elevation), $options.isReady || $data.isRefreshing ? `${$data.baseCss}-indicator-ready` : null])
        }, [
          $data.isRefreshing ? (openBlock(), createBlock(_component_bc_icon, {
            key: 0,
            name: "loading",
            provider: $props.iconProvider,
            size: 1.4,
            class: normalizeClass(["animate-spin"])
          }, null, 8, ["provider"])) : (openBlock(), createBlock(_component_bc_icon, {
            key: 1,
            name: $props.icon,
            provider: $props.iconProvider,
            size: 1.4,
            style: normalizeStyle({ transform: `rotate(${$options.isReady ? 180 : $options.progress * 180}deg)` }),
            class: normalizeClass([`${$data.baseCss}-arrow`])
          }, null, 8, ["name", "provider", "style", "class"]))
        ], 2)
      ])
    ], 2),
    createElementVNode("div", {
      class: normalizeClass([`${$data.baseCss}-content`])
    }, [
      renderSlot(_ctx.$slots, "default")
    ], 2),
    createElementVNode("span", {
      role: "status",
      class: normalizeClass(["sr-only"]),
      textContent: toDisplayString($data.isRefreshing ? $options.currentLabels.refreshing : "")
    }, null, 8, _hoisted_1$l)
  ], 38);
}
const BcPullToRefresh = /* @__PURE__ */ _export_sfc(_sfc_main$D, [["render", _sfc_render$C]]);
BcPullToRefresh.install = (Vue) => {
  Vue.component(BcPullToRefresh.name, BcPullToRefresh);
};
const _sfc_main$C = {
  name: "BcRadio",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("radio")
    };
  },
  emits: [
    "update:value"
  ],
  props: {
    label: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    value: {
      type: [
        String,
        Number
      ]
    }
  },
  methods: {
    onChange() {
      this.$parent.$emit("update:value", this.value);
    }
  },
  computed: {
    parent() {
      return this.$parent.$props;
    },
    checked() {
      return this.value === this.parent.value;
    },
    icon() {
      return this.parent[this.checked ? "iconChecked" : "iconUnchecked"];
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        this.parent.vertical ? null : ["inline-block", "align-middle"]
      ];
    },
    labelCssClasses() {
      return [
        "truncate",
        this.parent.labelUppercase ? "uppercase" : null,
        `font-${this.parent.labelFontWeight}`
      ];
    }
  }
};
const _hoisted_1$k = ["inert"];
const _hoisted_2$b = {
  class: /* @__PURE__ */ normalizeClass(["block", "cursor-pointer"])
};
const _hoisted_3$7 = ["checked", "disabled", "name", "value"];
function _sfc_render$B(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createElementBlock("li", {
    class: normalizeClass($options.componentCssClasses),
    role: "none",
    inert: $props.inert
  }, [
    createElementVNode("label", _hoisted_2$b, [
      createElementVNode("input", {
        onChange: _cache[0] || (_cache[0] = (...args) => $options.onChange && $options.onChange(...args)),
        class: normalizeClass(["sr-only"]),
        type: "radio",
        checked: $props.value === $options.parent.value,
        disabled: $props.disabled,
        name: $options.parent.name,
        value: $props.value
      }, null, 40, _hoisted_3$7),
      createVNode(_component_bc_table_layout, {
        role: "none",
        "y-align": "middle"
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                "aria-hidden": "true",
                class: normalizeClass([`${$data.baseCss}-icon-cell`]),
                "x-align": "center"
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_icon, {
                    provider: $options.parent.iconProvider,
                    name: $options.icon
                  }, null, 8, ["provider", "name"])
                ]),
                _: 1
              }, 8, ["class"]),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass(["p-1", "pl-0", "text-left", `${$data.baseCss}-label`])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_container, {
                    class: normalizeClass($options.labelCssClasses),
                    textContent: toDisplayString($props.label)
                  }, null, 8, ["class", "textContent"])
                ]),
                _: 1
              }, 8, ["class"])
            ]),
            _: 1
          })
        ]),
        _: 1
      })
    ])
  ], 10, _hoisted_1$k);
}
const BcRadio = /* @__PURE__ */ _export_sfc(_sfc_main$C, [["render", _sfc_render$B]]);
BcRadio.install = (Vue) => {
  Vue.component(BcRadio.name, BcRadio);
};
const _sfc_main$B = {
  name: "BcRadioGroup",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("radio-group")
    };
  },
  emits: [
    "update:value"
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? "block" : ["inline-block", "align-middle"],
        this.disabled && !this.inert ? "disabled" : null,
        `text-${this.size}`,
        "bc-container"
      ];
    }
  },
  props: {
    block: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    labelFontWeight: {
      type: String,
      default: "normal"
    },
    labelUppercase: {
      type: Boolean,
      default: false
    },
    iconChecked: {
      type: String,
      default: "radiobox-marked"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconUnchecked: {
      type: String,
      default: "radiobox-blank"
    },
    inert: {
      type: Boolean,
      default: false
    },
    name: {
      type: String,
      required: true
    },
    size: {
      type: String,
      default: "sm"
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    vertical: {
      type: Boolean,
      default: true
    },
    xAlign: {
      type: String,
      default: "left"
    }
  }
};
const _hoisted_1$j = ["inert"];
function _sfc_render$A(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("div", {
    role: "radiogroup",
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert
  }, [
    createElementVNode("ul", {
      role: "none",
      class: normalizeClass([`text-${$props.xAlign}`])
    }, [
      renderSlot(_ctx.$slots, "default")
    ], 2)
  ], 10, _hoisted_1$j);
}
const BcRadioGroup = /* @__PURE__ */ _export_sfc(_sfc_main$B, [["render", _sfc_render$A]]);
BcRadioGroup.install = (Vue) => {
  Vue.component(BcRadioGroup.name, BcRadioGroup);
};
const sliderProps = {
  props: {
    block: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    fontSize: {
      type: String,
      default: "sm"
    },
    height: {
      type: Number,
      default: 8
    },
    hint: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    max: {
      type: [
        Number,
        String
      ],
      default: 100
    },
    min: {
      type: Number,
      default: 0
    },
    minMaxLabels: {
      type: Boolean,
      default: true
    },
    name: {
      type: String
    },
    rounded: {
      type: Boolean,
      default: true
    },
    showSelectedRange: {
      type: Boolean,
      default: true
    },
    step: {
      type: [
        Number,
        String
      ],
      default: 1
    },
    tooltip: {
      type: Boolean,
      default: true
    },
    variant: {
      type: String,
      default: "solid"
    },
    width: {
      type: String
    }
  }
};
const DEFAULT_LABELS$b = {
  maximum: "maximum",
  minimum: "minimum"
};
const _sfc_main$A = {
  name: "BcRangeSlider",
  mixins: [
    methods,
    sliderProps
  ],
  data() {
    return {
      id: `bc-range-slider-${this.uuid()}`,
      baseCss: this.componentBaseCss("range-slider")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$b,
        ...this.labels
      };
    },
    minMaxLabelsCssClasses() {
      return [
        `${this.baseCss}-label-cell`,
        "p-1"
      ];
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.block ? null : "vertical-align-middle",
        this.disabled && !this.inert ? "disabled" : null,
        this.makeFontSize(this.fontSize),
        this.tooltip ? `${baseCss}-tooltip` : null,
        "select-none",
        "bc-css-slider"
      ];
    },
    inputSliderCssClasses() {
      return [
        "block",
        "w-full",
        "appearance-none",
        // 'cursor-pointer',
        "outline-none"
      ];
    },
    bottomSliderStyles() {
      return {
        marginTop: `${this.height * -1}px`
      };
    },
    componentStyle() {
      return {
        width: this.width
      };
    },
    getSliders() {
      return this.$el.querySelectorAll('input[type="range"]');
    },
    rangeCssClasses() {
      return [
        this.makeUiColorVariant(this.color, this.variant),
        "relative",
        "border-round-full"
      ];
    },
    rangeStyle() {
      const value = this.value;
      const max = this.max;
      const min = this.min;
      const toPercent = (value2) => {
        return (value2 - min) / (max - min) * 100;
      };
      const leftOffset = toPercent(value[0]);
      const rightOffset = toPercent(value[1]);
      const width = Math.abs(rightOffset - leftOffset);
      const height = this.height;
      return {
        height: `${height}px`,
        width: `${width}%`,
        marginLeft: leftOffset + "%",
        marginRight: rightOffset + "%",
        marginTop: `${height * -1}px`
      };
    },
    makeTooltip() {
      const value = this.value;
      return `${value[0]} / ${value[1]}`;
    }
  },
  emits: [
    "update:value"
  ],
  props: {
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    value: {
      type: Array,
      default() {
        return [0, 100];
      }
    }
  },
  methods: {
    // "<label>, minimum", or the thumb's name alone without a label
    thumbLabel(thumb) {
      return [this.label, this.currentLabels[thumb]].filter(Boolean).join(", ");
    },
    // a press on the track (not on a thumb, which the input handles itself): the nearer thumb jumps to the pointer and
    // follows it until the press ends, as a native slider's thumb does
    onTrackPointerDown($event) {
      if (this.disabled || $event.button !== 0 || $event.target.tagName === "INPUT") {
        return;
      }
      const value = this.valueAt($event.clientX);
      if (value === null) {
        return;
      }
      const [low, high] = this.value;
      let index = Math.abs(value - low) < Math.abs(value - high) ? 0 : 1;
      if (low === high) {
        index = value < low ? 0 : 1;
      }
      $event.preventDefault();
      this.dragIndex = index;
      this.setEnd(value);
      this.getSliders[this.dragIndex].focus();
      const cell = $event.currentTarget;
      cell.setPointerCapture($event.pointerId);
      const onMove = (moveEvent) => {
        const moved = this.valueAt(moveEvent.clientX);
        if (moved !== null) {
          this.setEnd(moved);
        }
      };
      const onEnd = () => {
        cell.removeEventListener("pointermove", onMove);
        cell.removeEventListener("lostpointercapture", onEnd);
      };
      cell.addEventListener("pointermove", onMove);
      cell.addEventListener("lostpointercapture", onEnd);
    },
    // the value under a pointer position: the thumb's center runs from half a thumb inside the track's left edge to half a
    // thumb inside its right edge; snapped to step and kept within min/max
    valueAt(clientX) {
      const input = this.getSliders[0];
      const min = parseFloat(this.min);
      const max = parseFloat(this.max);
      if (!input || !(max > min)) {
        return null;
      }
      const rect = input.getBoundingClientRect();
      const thumb = this.height * 2;
      const ratio = Math.min(Math.max((clientX - rect.left - thumb / 2) / Math.max(rect.width - thumb, 1), 0), 1);
      let value = min + ratio * (max - min);
      const step = parseFloat(this.step);
      if (step > 0) {
        const decimals2 = (String(this.step).split(".")[1] || "").length;
        value = parseFloat((min + Math.round((value - min) / step) * step).toFixed(decimals2));
      }
      return Math.min(Math.max(value, min), max);
    },
    // moves the dragged end; crossing the other end swaps them, so the dragged thumb keeps following the pointer
    setEnd(value) {
      const values = [...this.value];
      values[this.dragIndex] = value;
      if (values[0] > values[1]) {
        values.reverse();
        this.dragIndex = 1 - this.dragIndex;
        this.getSliders[this.dragIndex].focus();
      }
      if (values[0] !== this.value[0] || values[1] !== this.value[1]) {
        this.$emit("update:value", values);
      }
    },
    onInput() {
      const slides = this.getSliders;
      let sliderTopValue = parseFloat(slides[0].value);
      let sliderBottomValue = parseFloat(slides[1].value);
      if (sliderTopValue > sliderBottomValue) {
        const tempValue = sliderBottomValue;
        sliderBottomValue = sliderTopValue;
        sliderTopValue = tempValue;
      }
      this.$emit("update:value", [sliderTopValue, sliderBottomValue]);
    },
    makeName(slider = "top") {
      const name = this.name;
      return name ? `${name}-${slider}` : null;
    }
  }
};
const _hoisted_1$i = ["aria-label", "aria-describedby", "min", "max", "value", "step", "name"];
const _hoisted_2$a = ["aria-label", "aria-describedby", "min", "max", "value", "step", "name"];
function _sfc_render$z(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  return openBlock(), createBlock(_component_bc_container, {
    "data-name": _ctx.name,
    "data-range-slider-id": $data.id,
    class: normalizeClass($options.componentCssClasses),
    inert: _ctx.inert,
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, {
        role: "none",
        "y-align": "middle"
      }, {
        default: withCtx(() => [
          _ctx.label ? (openBlock(), createBlock(_component_bc_table_layout_row, {
            key: 0,
            role: "none"
          }, {
            default: withCtx(() => [
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass(["w-full", "p-1"])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_text_field_label, {
                    id: `${$data.id}-label`,
                    text: _ctx.label,
                    class: normalizeClass([`${$data.baseCss}-label`, "text-left", _ctx.labelsUppercase ? "uppercase" : null])
                  }, null, 8, ["id", "text", "class"])
                ]),
                _: 1
              }),
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 1
          })) : createCommentVNode("", true),
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                "aria-hidden": "true",
                "x-align": "right",
                class: normalizeClass($options.minMaxLabelsCssClasses),
                textContent: toDisplayString(_ctx.min)
              }, null, 8, ["class", "textContent"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass(["w-full", "p-1", "bcq-tooltip-top", `${$data.baseCss}-track`]),
                "data-tooltip": $options.makeTooltip,
                onPointerdown: $options.onTrackPointerDown
              }, {
                default: withCtx(() => [
                  createElementVNode("input", {
                    onInput: _cache[0] || (_cache[0] = (...args) => $options.onInput && $options.onInput(...args)),
                    "aria-label": $options.thumbLabel("minimum"),
                    "aria-describedby": _ctx.hint ? `${$data.id}-hint` : null,
                    min: _ctx.min,
                    max: _ctx.max,
                    value: $props.value[0],
                    step: _ctx.step,
                    name: $options.makeName("top"),
                    class: normalizeClass([$options.inputSliderCssClasses, `${$data.baseCss}-top-slider`]),
                    type: "range"
                  }, null, 42, _hoisted_1$i),
                  createElementVNode("input", {
                    onInput: _cache[1] || (_cache[1] = (...args) => $options.onInput && $options.onInput(...args)),
                    "aria-label": $options.thumbLabel("maximum"),
                    "aria-describedby": _ctx.hint ? `${$data.id}-hint` : null,
                    min: _ctx.min,
                    max: _ctx.max,
                    value: $props.value[1],
                    step: _ctx.step,
                    name: $options.makeName("bottom"),
                    class: normalizeClass([$options.inputSliderCssClasses, `${$data.baseCss}-bottom-slider`]),
                    type: "range",
                    style: normalizeStyle($options.bottomSliderStyles)
                  }, null, 46, _hoisted_2$a),
                  _ctx.showSelectedRange ? (openBlock(), createBlock(_component_bc_container, {
                    key: 0,
                    style: normalizeStyle($options.rangeStyle),
                    class: normalizeClass($options.rangeCssClasses)
                  }, null, 8, ["style", "class"])) : createCommentVNode("", true)
                ]),
                _: 1
              }, 8, ["class", "data-tooltip", "onPointerdown"]),
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                "aria-hidden": "true",
                "x-align": "left",
                class: normalizeClass($options.minMaxLabelsCssClasses),
                textContent: toDisplayString(_ctx.max)
              }, null, 8, ["class", "textContent"])) : createCommentVNode("", true)
            ]),
            _: 1
          }),
          _ctx.hint ? (openBlock(), createBlock(_component_bc_table_layout_row, {
            key: 1,
            role: "none"
          }, {
            default: withCtx(() => [
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass(["w-full", "p-1"])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_text_field_label, {
                    id: `${$data.id}-hint`,
                    text: _ctx.hint,
                    class: normalizeClass([`${$data.baseCss}-label`, "text-right", _ctx.labelsUppercase ? "uppercase" : null])
                  }, null, 8, ["id", "text", "class"])
                ]),
                _: 1
              }),
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 1
          })) : createCommentVNode("", true)
        ]),
        _: 1
      }),
      createVNode(_component_bc_reactive_style, null, {
        default: withCtx(() => [
          createTextVNode(' .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-runnable-track { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height) + 'px; } .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-track { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height) + 'px; } .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-thumb { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height * 2) + "px; width: " + toDisplayString(_ctx.height * 2) + "px; margin-top: -" + toDisplayString(_ctx.height / 2) + 'px; } .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-thumb { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height * 2) + "px; width: " + toDisplayString(_ctx.height * 2) + "px; margin-top: -" + toDisplayString(_ctx.height / 2) + 'px; } .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + ' ); } .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + ' ); } .bc-app-theme-dark .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + '-dark ); } .bc-app-theme-dark .bc-range-slider[data-range-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + "-dark ); } ", 1)
        ]),
        _: 1
      })
    ]),
    _: 1
  }, 8, ["data-name", "data-range-slider-id", "class", "inert", "style"]);
}
const BcRangeSlider = /* @__PURE__ */ _export_sfc(_sfc_main$A, [["render", _sfc_render$z]]);
BcRangeSlider.install = (Vue) => {
  Vue.component(BcRangeSlider.name, BcRangeSlider);
};
const DEFAULT_LABELS$a = {
  item: "{value} of {items} stars",
  noRating: "No rating",
  rating: "Rating"
};
const _sfc_main$z = {
  name: "BcRating",
  mixins: [
    methods
  ],
  data() {
    return {
      id: this.uuid(),
      baseCss: this.componentBaseCss("rating")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$a,
        ...this.labels
      };
    },
    // the value the keyboard can reach first: the current one, else the lowest
    minValue() {
      return this.noRating ? 0 : 1;
    },
    focusableValue() {
      const value = this.value || 0;
      return value >= this.minValue && value <= this.items ? value : this.minValue;
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? null : "align-middle",
        this.disabled && !this.inert ? "disabled" : null,
        "white-space-nowrap",
        "select-none"
      ];
    },
    noRatingCssClasses() {
      return [
        `${this.baseCss}-no-rating`,
        "opacity-50",
        "hover:opacity-100",
        "cursor-pointer",
        "transition-opacity",
        "transition-duration-300"
      ];
    },
    componentInnerWrapperCssClasses() {
      return [
        `${this.baseCss}-inner-wrapper`,
        "inline-block",
        "align-middle",
        "border-none",
        "white-space-nowrap"
      ];
    }
  },
  emits: [
    "update:value"
  ],
  props: {
    block: {
      type: Boolean,
      default: false
    },
    colorSelected: {
      type: String,
      default: "#f59e0b"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    icon: {
      type: String,
      default: "star"
    },
    iconNoRating: {
      type: String,
      default: "cancel"
    },
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    iconsSize: {
      type: Number,
      default: 2
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Number,
      default: 5
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    noRating: {
      type: Boolean,
      default: false
    },
    value: {
      type: Number
    }
  },
  methods: {
    itemLabel(value) {
      return this.currentLabels.item.replace("{value}", value).replace("{items}", this.items);
    },
    tabIndexFor(value) {
      if (this.disabled || this.inert) {
        return null;
      }
      return value === this.focusableValue ? 0 : -1;
    },
    // arrows (right/up higher, left/down lower), Home, End: select and focus; Space/Enter select the focused one
    onKeyDown($event) {
      if (this.disabled) {
        return;
      }
      const key = $event.key;
      const target = $event.target.closest("[data-bc-rating-value]");
      const current = target ? parseInt(target.getAttribute("data-bc-rating-value"), 10) : this.focusableValue;
      const steps = {
        ArrowRight: 1,
        ArrowUp: 1,
        ArrowLeft: -1,
        ArrowDown: -1
      };
      let next = null;
      if (key in steps) {
        next = current + steps[key];
      } else if (key === "Home") {
        next = this.minValue;
      } else if (key === "End") {
        next = this.items;
      } else if (key === " " || key === "Enter") {
        next = current;
      }
      if (next === null) {
        return;
      }
      $event.preventDefault();
      next = Math.max(this.minValue, Math.min(this.items, next));
      this.onClick(next);
      this.$nextTick(() => {
        const item = this.$el.querySelector(`[data-bc-rating-value="${next}"]`);
        if (item) {
          item.focus();
        }
      });
    },
    makeValue(index) {
      return this.items - index;
    },
    itemCssClasses(index) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-item`,
        this.makeValue(index) === this.value ? `${baseCss}-item-selected` : null,
        "transition-all",
        "transition-duration-300",
        "cursor-pointer"
      ];
    },
    labelsCssClasses(label = true) {
      return [
        `${this.baseCss}-label`,
        this.labelsUppercase ? "uppercase" : null,
        label ? "mb-1" : "mt-1",
        label ? "text-left" : "text-right"
      ];
    },
    onClick(value) {
      this.$emit("update:value", parseInt(value, 10));
    }
  }
};
function _sfc_render$y(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  return openBlock(), createBlock(_component_bc_container, {
    "data-bc-rating-id": $data.id,
    inert: $props.inert,
    display: $props.block ? "block" : "inline-block",
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $props.label ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 0,
        id: `bc-rating-${$data.id}-label`,
        text: $props.label,
        class: normalizeClass($options.labelsCssClasses())
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true),
      createVNode(_component_bc_container, {
        role: "radiogroup",
        "aria-labelledby": $props.label ? `bc-rating-${$data.id}-label` : null,
        "aria-label": $props.label ? null : $options.currentLabels.rating,
        "aria-disabled": $props.disabled ? "true" : null,
        class: normalizeClass(["flex", "flex-row", "flex-row-reverse"]),
        onKeydown: $options.onKeyDown
      }, {
        default: withCtx(() => [
          (openBlock(true), createElementBlock(Fragment, null, renderList($props.items, (star, index) => {
            return openBlock(), createBlock(_component_bc_icon, {
              role: "radio",
              "aria-checked": $options.makeValue(index) === $props.value ? "true" : "false",
              "aria-label": $options.itemLabel($options.makeValue(index)),
              tabindex: $options.tabIndexFor($options.makeValue(index)),
              "data-bc-rating-value": $options.makeValue(index),
              onClick: ($event) => $options.onClick($options.makeValue(index)),
              name: $props.icon,
              provider: $props.iconsProvider,
              size: $props.iconsSize,
              class: normalizeClass($options.itemCssClasses(index))
            }, null, 8, ["aria-checked", "aria-label", "tabindex", "data-bc-rating-value", "onClick", "name", "provider", "size", "class"]);
          }), 256)),
          $props.noRating ? (openBlock(), createBlock(_component_bc_icon, {
            key: 0,
            role: "radio",
            "aria-checked": !$props.value ? "true" : "false",
            "aria-label": $options.currentLabels.noRating,
            tabindex: $options.tabIndexFor(0),
            "data-bc-rating-value": "0",
            onClick: _cache[0] || (_cache[0] = ($event) => $options.onClick(0)),
            name: $props.iconNoRating,
            provider: $props.iconsProvider,
            size: $props.iconsSize,
            class: normalizeClass($options.noRatingCssClasses)
          }, null, 8, ["aria-checked", "aria-label", "tabindex", "name", "provider", "size", "class"])) : createCommentVNode("", true)
        ]),
        _: 1
      }, 8, ["aria-labelledby", "aria-label", "aria-disabled", "onKeydown"]),
      $props.hint ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 1,
        text: $props.hint,
        class: normalizeClass($options.labelsCssClasses(false))
      }, null, 8, ["text", "class"])) : createCommentVNode("", true),
      createVNode(_component_bc_reactive_style, null, {
        default: withCtx(() => [
          createTextVNode(' .bc-rating[data-bc-rating-id="' + toDisplayString($data.id) + '"] .bc-rating-item:hover, .bc-rating[data-bc-rating-id="' + toDisplayString($data.id) + '"] .bc-rating-item.bc-rating-item-selected, .bc-rating[data-bc-rating-id="' + toDisplayString($data.id) + '"] .bc-rating-item:hover ~ .bc-rating-item, .bc-rating[data-bc-rating-id="' + toDisplayString($data.id) + '"] .bc-rating-item.bc-rating-item-selected ~ .bc-rating-item { color: ' + toDisplayString($props.colorSelected) + "; } ", 1)
        ]),
        _: 1
      })
    ]),
    _: 1
  }, 8, ["data-bc-rating-id", "inert", "display", "class"]);
}
const BcRating = /* @__PURE__ */ _export_sfc(_sfc_main$z, [["render", _sfc_render$y]]);
BcRating.install = (Vue) => {
  Vue.component(BcRating.name, BcRating);
};
const DEFAULT_LABELS$9 = {
  first: "First page",
  last: "Last page",
  next: "Next page",
  page: "Page {page}",
  pager: "Pagination",
  previous: "Previous page"
};
const _sfc_main$y = {
  name: "BcPager",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("pager")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$9,
        ...this.labels
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        `text-${this.align}`,
        "select-none"
      ];
    },
    // 0-based indexes of the page buttons to show, null for an ellipsis gap: all pages, a window of visiblePages around
    // the current page, or (with ellipsis) visiblePages slots holding the first and last pages: 1 … 4 5 6 … 100
    pageIndexes() {
      const pages = Math.max(this.pages, 0);
      const slots = this.visiblePages;
      if (slots <= 0 || pages <= slots) {
        return Array.from({ length: pages }, (value, index) => index);
      }
      const range = (from, to) => Array.from({ length: to - from + 1 }, (value, index) => from + index);
      const page = Math.min(Math.max(this.page, 0), pages - 1);
      const last = pages - 1;
      if (this.ellipsis && slots >= 5) {
        if (page <= slots - 4) {
          return [...range(0, slots - 3), null, last];
        }
        if (page >= last - (slots - 4)) {
          return [0, null, ...range(last - (slots - 3), last)];
        }
        const middle = slots - 4;
        const start2 = page - Math.floor((middle - 1) / 2);
        return [0, null, ...range(start2, start2 + middle - 1), null, last];
      }
      const start = Math.min(Math.max(page - Math.floor(slots / 2), 0), pages - slots);
      return range(start, start + slots - 1);
    },
    ellipsisCssClasses() {
      return [
        `${this.baseCss}-ellipsis`,
        this.makeFontSize(this.size),
        "inline-block",
        "align-middle",
        "m-1",
        "px-1",
        "opacity-50"
      ];
    },
    buttonClasses() {
      return [
        "m-1",
        "transition-all",
        "transition-duration-100",
        "transition-ease-in"
      ];
    }
  },
  emits: [
    "update:page"
  ],
  props: {
    align: {
      type: String,
      default: "center",
      validator: (value) => {
        return [
          "left",
          "center",
          "right"
        ].includes(value);
      }
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "md"
    },
    ellipsis: {
      type: Boolean,
      default: false
    },
    firstLastButtons: {
      type: Boolean,
      default: true
    },
    fontWeight: {
      type: String,
      default: "medium"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    icons: {
      type: Object,
      default() {
        return {
          prev: "chevron-left",
          next: "chevron-right",
          first: "chevron-double-left",
          last: "chevron-double-right"
        };
      }
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    page: {
      type: Number,
      required: true
    },
    pages: {
      type: Number,
      required: true
    },
    prevNextButtons: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "sm"
    },
    variant: {
      type: String,
      default: "solid"
    },
    visiblePages: {
      type: Number,
      default: 0
    }
  },
  methods: {
    goToPage(index) {
      this.$emit("update:page", index);
    }
  }
};
const _hoisted_1$h = {
  class: /* @__PURE__ */ normalizeClass(["inline-list"])
};
const _hoisted_2$9 = { key: 0 };
const _hoisted_3$6 = { key: 1 };
const _hoisted_4$4 = { key: 2 };
const _hoisted_5$2 = { key: 3 };
function _sfc_render$x(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    role: "navigation",
    "aria-label": $options.currentLabels.pager,
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createElementVNode("ul", _hoisted_1$h, [
        $props.firstLastButtons ? (openBlock(), createElementBlock("li", _hoisted_2$9, [
          createVNode(_component_bc_btn, {
            "aria-label": $options.currentLabels.first,
            onClick: _cache[0] || (_cache[0] = ($event) => $options.goToPage(0)),
            disabled: $props.page === 0,
            "font-weight": $props.fontWeight,
            color: $props.color,
            variant: $props.variant,
            size: $props.size,
            class: normalizeClass($options.buttonClasses),
            icon: $props.icons.first,
            "icon-provider": $props.iconProvider,
            elevation: $props.elevation,
            roundness: $props.roundness
          }, null, 8, ["aria-label", "disabled", "font-weight", "color", "variant", "size", "class", "icon", "icon-provider", "elevation", "roundness"])
        ])) : createCommentVNode("", true),
        $props.prevNextButtons ? (openBlock(), createElementBlock("li", _hoisted_3$6, [
          createVNode(_component_bc_btn, {
            "aria-label": $options.currentLabels.previous,
            onClick: _cache[1] || (_cache[1] = ($event) => $options.goToPage($props.page - 1)),
            disabled: $props.page === 0,
            "font-weight": $props.fontWeight,
            color: $props.color,
            variant: $props.variant,
            size: $props.size,
            class: normalizeClass($options.buttonClasses),
            icon: $props.icons.prev,
            "icon-provider": $props.iconProvider,
            elevation: $props.elevation,
            roundness: $props.roundness
          }, null, 8, ["aria-label", "disabled", "font-weight", "color", "variant", "size", "class", "icon", "icon-provider", "elevation", "roundness"])
        ])) : createCommentVNode("", true),
        (openBlock(true), createElementBlock(Fragment, null, renderList($options.pageIndexes, (index, position) => {
          return openBlock(), createElementBlock("li", {
            key: index === null ? `ellipsis-${position}` : index
          }, [
            index === null ? (openBlock(), createElementBlock("span", {
              key: 0,
              "aria-hidden": "true",
              class: normalizeClass($options.ellipsisCssClasses)
            }, "…", 2)) : (openBlock(), createBlock(_component_bc_btn, {
              key: 1,
              "aria-label": $options.currentLabels.page.replace("{page}", index + 1),
              "aria-current": index === $props.page ? "page" : null,
              onClick: ($event) => $options.goToPage(index),
              "font-weight": $props.fontWeight,
              color: $props.color,
              variant: $props.variant,
              size: $props.size,
              class: normalizeClass([$options.buttonClasses, index === $props.page ? `${$data.baseCss}-btn-selected` : null]),
              elevation: $props.elevation,
              roundness: $props.roundness
            }, {
              default: withCtx(() => [
                createTextVNode(toDisplayString(index + 1), 1)
              ]),
              _: 2
            }, 1032, ["aria-label", "aria-current", "onClick", "font-weight", "color", "variant", "size", "class", "elevation", "roundness"]))
          ]);
        }), 128)),
        $props.prevNextButtons ? (openBlock(), createElementBlock("li", _hoisted_4$4, [
          createVNode(_component_bc_btn, {
            "aria-label": $options.currentLabels.next,
            onClick: _cache[2] || (_cache[2] = ($event) => $options.goToPage($props.page + 1)),
            disabled: $props.page === $props.pages - 1,
            "font-weight": $props.fontWeight,
            color: $props.color,
            variant: $props.variant,
            size: $props.size,
            class: normalizeClass($options.buttonClasses),
            icon: $props.icons.next,
            "icon-provider": $props.iconProvider,
            elevation: $props.elevation,
            roundness: $props.roundness
          }, null, 8, ["aria-label", "disabled", "font-weight", "color", "variant", "size", "class", "icon", "icon-provider", "elevation", "roundness"])
        ])) : createCommentVNode("", true),
        $props.firstLastButtons ? (openBlock(), createElementBlock("li", _hoisted_5$2, [
          createVNode(_component_bc_btn, {
            "aria-label": $options.currentLabels.last,
            onClick: _cache[3] || (_cache[3] = ($event) => $options.goToPage($props.pages - 1)),
            disabled: $props.page === $props.pages - 1,
            "font-weight": $props.fontWeight,
            color: $props.color,
            variant: $props.variant,
            size: $props.size,
            class: normalizeClass($options.buttonClasses),
            icon: $props.icons.last,
            "icon-provider": $props.iconProvider,
            elevation: $props.elevation,
            roundness: $props.roundness
          }, null, 8, ["aria-label", "disabled", "font-weight", "color", "variant", "size", "class", "icon", "icon-provider", "elevation", "roundness"])
        ])) : createCommentVNode("", true)
      ])
    ]),
    _: 1
  }, 8, ["aria-label", "inert", "class"]);
}
const BcPager = /* @__PURE__ */ _export_sfc(_sfc_main$y, [["render", _sfc_render$x]]);
BcPager.install = (Vue) => {
  Vue.component(BcPager.name, BcPager);
};
const DEFAULT_LABELS$8 = {
  progress: "Progress"
};
const _sfc_main$x = {
  name: "BcProgressbar",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-progressbar-${this.uuid()}`,
      baseCss: this.componentBaseCss("progressbar")
    };
  },
  emits: [
    "update:value",
    "icon-left-click",
    "icon-right-click"
  ],
  props: {
    block: {
      type: Boolean,
      default: true
    },
    comparator: {
      type: Number,
      default: 100
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "none"
    },
    height: {
      type: String,
      default: "8px"
    },
    hint: {
      type: String
    },
    iconCursor: {
      type: String,
      default: "default"
    },
    iconLeft: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconRight: {
      type: String
    },
    indeterminate: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    percentageToFixed: {
      type: Number,
      default: 0
    },
    progressColor: {
      type: String,
      default: "secondary"
    },
    reversed: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: "full"
    },
    size: {
      type: String,
      default: "sm"
    },
    tag: {
      type: String,
      default: "div"
    },
    value: {
      type: Number,
      default: 0
    },
    width: {
      type: String
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$8,
        ...this.labels
      };
    },
    getPercentage() {
      return `${(100 * this.value / this.comparator).toFixed(this.percentageToFixed)}%`;
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        this.indeterminate ? `${baseCss}-indeterminate` : null,
        this.block ? "block" : ["align-middle", "inline-block"],
        `text-${this.size}`,
        "cursor-default",
        "select-none"
      ];
    },
    componentStyle() {
      return {
        width: this.width
      };
    },
    iconCellCssClasses() {
      return [
        `${this.baseCss}-icon-cell`,
        "p-1"
      ];
    },
    labelsCssClasses() {
      return [
        this.labelsUppercase ? "uppercase" : null,
        "select-none"
      ];
    },
    trackCssClasses() {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-track`,
        this.reversed ? `${baseCss}-track-reversed` : null,
        `border-round-${this.roundness}`,
        `shadow-${this.elevation}`,
        "overflow-hidden"
      ];
    },
    progressCssClasses() {
      return [
        `${this.baseCss}-progress`,
        `bg-${this.progressColor}-solid`,
        `border-round-${this.roundness}`,
        "transition-all",
        "transition-duration-300",
        "transition-ease-out"
      ];
    },
    trackStyle() {
      return {
        height: this.height
      };
    },
    progressStyle() {
      return {
        width: this.getPercentage,
        height: this.height
      };
    }
  }
};
const _hoisted_1$g = ["inert"];
function _sfc_render$w(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert,
    style: normalizeStyle($options.componentStyle)
  }, [
    createVNode(_component_bc_table_layout, {
      role: "none",
      "y-align": "middle"
    }, {
      default: withCtx(() => [
        $props.label ? (openBlock(), createBlock(_component_bc_table_layout_row, {
          key: 0,
          role: "none"
        }, {
          default: withCtx(() => [
            $props.iconLeft ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
              key: 0,
              role: "none"
            })) : createCommentVNode("", true),
            createVNode(_component_bc_table_layout_cell, {
              role: "none",
              class: normalizeClass(["w-full"])
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_text_field_label, {
                  id: `${$data.id}-label`,
                  text: $props.label,
                  class: normalizeClass([`${$data.baseCss}-label`, "mb-1", "text-left", $options.labelsCssClasses])
                }, null, 8, ["id", "text", "class"])
              ]),
              _: 1
            }),
            $props.iconRight ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
              key: 1,
              role: "none"
            })) : createCommentVNode("", true)
          ]),
          _: 1
        })) : createCommentVNode("", true),
        createVNode(_component_bc_table_layout_row, { role: "none" }, {
          default: withCtx(() => [
            $props.iconLeft ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
              key: 0,
              role: "none",
              "x-align": "center",
              class: normalizeClass($options.iconCellCssClasses)
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_icon, {
                  provider: $props.iconProvider,
                  name: $props.iconLeft,
                  class: normalizeClass([`cursor-${$props.iconCursor}`, `${$data.baseCss}-icon-left`]),
                  onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("icon-left-click", $event.target))
                }, null, 8, ["provider", "name", "class"])
              ]),
              _: 1
            }, 8, ["class"])) : createCommentVNode("", true),
            createVNode(_component_bc_table_layout_cell, {
              role: "none",
              class: normalizeClass(["w-full"])
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_container, {
                  role: "progressbar",
                  "aria-valuemin": "0",
                  "aria-valuemax": $props.comparator,
                  "aria-valuenow": $props.indeterminate ? null : $props.value,
                  "aria-valuetext": $props.indeterminate ? null : $options.getPercentage,
                  "aria-labelledby": $props.label ? `${$data.id}-label` : null,
                  "aria-label": $props.label ? null : $options.currentLabels.progress,
                  style: normalizeStyle($options.trackStyle),
                  class: normalizeClass($options.trackCssClasses)
                }, {
                  default: withCtx(() => [
                    createVNode(_component_bc_container, {
                      class: normalizeClass($options.progressCssClasses),
                      style: normalizeStyle($options.progressStyle)
                    }, null, 8, ["class", "style"])
                  ]),
                  _: 1
                }, 8, ["aria-valuemax", "aria-valuenow", "aria-valuetext", "aria-labelledby", "aria-label", "style", "class"])
              ]),
              _: 1
            }),
            $props.iconRight ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
              key: 1,
              role: "none",
              "x-align": "center",
              class: normalizeClass($options.iconCellCssClasses)
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_icon, {
                  provider: $props.iconProvider,
                  name: $props.iconRight,
                  class: normalizeClass([`cursor-${$props.iconCursor}`, `${$data.baseCss}-icon-right`]),
                  onClick: _cache[1] || (_cache[1] = ($event) => _ctx.$emit("icon-right-click", $event.target))
                }, null, 8, ["provider", "name", "class"])
              ]),
              _: 1
            }, 8, ["class"])) : createCommentVNode("", true)
          ]),
          _: 1
        }),
        $props.hint ? (openBlock(), createBlock(_component_bc_table_layout_row, {
          key: 1,
          role: "none"
        }, {
          default: withCtx(() => [
            $props.iconLeft ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
              key: 0,
              role: "none"
            })) : createCommentVNode("", true),
            createVNode(_component_bc_table_layout_cell, {
              role: "none",
              class: normalizeClass(["w-full"])
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_text_field_label, {
                  text: $props.hint,
                  class: normalizeClass([`${$data.baseCss}-hint`, "mt-1", "text-right", $options.labelsCssClasses])
                }, null, 8, ["text", "class"])
              ]),
              _: 1
            }),
            $props.iconRight ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
              key: 1,
              role: "none"
            })) : createCommentVNode("", true)
          ]),
          _: 1
        })) : createCommentVNode("", true)
      ]),
      _: 1
    })
  ], 14, _hoisted_1$g);
}
const BcProgressbar = /* @__PURE__ */ _export_sfc(_sfc_main$x, [["render", _sfc_render$w]]);
BcProgressbar.install = (Vue) => {
  Vue.component(BcProgressbar.name, BcProgressbar);
};
const _sfc_main$w = {
  name: "BcReactiveStyle",
  render() {
    return h("style", this.$slots.default());
  }
};
_sfc_main$w.install = (Vue) => {
  Vue.component(_sfc_main$w.name, _sfc_main$w);
};
const _sfc_main$v = {
  name: "BcSkeletonLoader",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("skeleton-loader")
    };
  },
  props: {
    animation: {
      type: String,
      default: "pulse"
    },
    block: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: "secondary"
    },
    elevation: {
      type: String,
      default: "md"
    },
    height: {
      type: String,
      default: "16px"
    },
    roundness: {
      type: String,
      default: "full"
    },
    variant: {
      type: String,
      default: "solid"
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? null : ["align-middle"],
        this.makeUiColorVariant(this.color, this.variant),
        this.makeBorderRadius(this.roundness),
        this.makeAnimation(this.animation),
        this.makeElevation(this.elevation),
        "select-none",
        "overflow-hidden"
      ];
    },
    componentStyles() {
      return {
        height: this.height
      };
    }
  },
  methods: {}
};
function _sfc_render$v(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    display: $props.block ? "block" : "inline-block",
    style: normalizeStyle($options.componentStyles),
    class: normalizeClass($options.componentCssClasses)
  }, null, 8, ["display", "style", "class"]);
}
const ComponentTemplate = /* @__PURE__ */ _export_sfc(_sfc_main$v, [["render", _sfc_render$v]]);
ComponentTemplate.install = (Vue) => {
  Vue.component(ComponentTemplate.name, ComponentTemplate);
};
const _sfc_main$u = {
  name: "BcSlider",
  mixins: [
    methods,
    sliderProps
  ],
  data() {
    return {
      id: `bc-slider-${this.uuid()}`,
      baseCss: this.componentBaseCss("slider")
    };
  },
  emits: [
    "update:value"
  ],
  props: {
    value: {
      type: [
        Number,
        String
      ],
      default: 0
    }
  },
  computed: {
    rangeStyle() {
      const value = this.value;
      const max = this.max;
      const min = this.min;
      const sliderPercent = (value2, min2, max2) => {
        const percent2 = (value2 - min2) / (max2 - min2) * 100;
        return Math.min(100, Math.max(0, percent2));
      };
      const percent = sliderPercent(value, min, max);
      const height = this.height;
      return {
        height: `${height}px`,
        width: `${percent}%`,
        marginTop: `${height * -1}px`
      };
    },
    rangeCssClasses() {
      return [
        this.makeUiColorVariant(this.color, this.variant),
        "relative",
        "border-round-full",
        "pointer-events-none"
      ];
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.block ? null : "vertical-align-middle",
        this.disabled && !this.inert ? "disabled" : null,
        this.makeFontSize(this.fontSize),
        this.tooltip ? `${baseCss}-tooltip` : null,
        "select-none",
        "bc-css-slider"
      ];
    },
    minMaxLabelsCssClasses() {
      return [
        `${this.baseCss}-label-cell`,
        "p-1"
      ];
    },
    componentStyle() {
      return {
        width: this.width
      };
    },
    inputSliderCssClasses() {
      return [
        "block",
        "w-full",
        "appearance-none",
        // 'cursor-pointer',
        "outline-none"
      ];
    }
  }
};
const _hoisted_1$f = ["aria-labelledby", "aria-describedby", "name", "min", "max", "step", "value"];
function _sfc_render$u(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  return openBlock(), createBlock(_component_bc_container, {
    "data-name": _ctx.name,
    "data-slider-id": $data.id,
    inert: _ctx.inert,
    display: _ctx.block ? "block" : "inline-block",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, {
        role: "none",
        "y-align": "middle"
      }, {
        default: withCtx(() => [
          _ctx.label ? (openBlock(), createBlock(_component_bc_table_layout_row, {
            key: 0,
            role: "none"
          }, {
            default: withCtx(() => [
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass(["w-full", "p-1"])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_text_field_label, {
                    id: `${$data.id}-label`,
                    text: _ctx.label,
                    class: normalizeClass([`${$data.baseCss}-label`, "text-left", _ctx.labelsUppercase ? "uppercase" : null])
                  }, null, 8, ["id", "text", "class"])
                ]),
                _: 1
              }),
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 1
          })) : createCommentVNode("", true),
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                "aria-hidden": "true",
                "x-align": "right",
                class: normalizeClass($options.minMaxLabelsCssClasses),
                textContent: toDisplayString(_ctx.min)
              }, null, 8, ["class", "textContent"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass(["w-full", "p-1", "bcq-tooltip-top"]),
                "data-tooltip": $props.value
              }, {
                default: withCtx(() => [
                  createElementVNode("input", {
                    type: "range",
                    "aria-labelledby": _ctx.label ? `${$data.id}-label` : null,
                    "aria-describedby": _ctx.hint ? `${$data.id}-hint` : null,
                    name: _ctx.name,
                    min: _ctx.min,
                    max: _ctx.max,
                    step: _ctx.step,
                    value: $props.value,
                    onInput: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("update:value", parseFloat($event.target.value))),
                    class: normalizeClass($options.inputSliderCssClasses)
                  }, null, 42, _hoisted_1$f),
                  _ctx.showSelectedRange ? (openBlock(), createBlock(_component_bc_container, {
                    key: 0,
                    style: normalizeStyle($options.rangeStyle),
                    class: normalizeClass($options.rangeCssClasses)
                  }, null, 8, ["style", "class"])) : createCommentVNode("", true)
                ]),
                _: 1
              }, 8, ["data-tooltip"]),
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                "aria-hidden": "true",
                "x-align": "left",
                class: normalizeClass($options.minMaxLabelsCssClasses),
                textContent: toDisplayString(_ctx.max)
              }, null, 8, ["class", "textContent"])) : createCommentVNode("", true)
            ]),
            _: 1
          }),
          _ctx.hint ? (openBlock(), createBlock(_component_bc_table_layout_row, {
            key: 1,
            role: "none"
          }, {
            default: withCtx(() => [
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 0,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass(["w-full", "p-1"])
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_text_field_label, {
                    id: `${$data.id}-hint`,
                    text: _ctx.hint,
                    class: normalizeClass([`${$data.baseCss}-label`, "text-right", _ctx.labelsUppercase ? "uppercase" : null])
                  }, null, 8, ["id", "text", "class"])
                ]),
                _: 1
              }),
              _ctx.minMaxLabels ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                key: 1,
                role: "none",
                class: normalizeClass($options.minMaxLabelsCssClasses)
              }, null, 8, ["class"])) : createCommentVNode("", true)
            ]),
            _: 1
          })) : createCommentVNode("", true)
        ]),
        _: 1
      }),
      createVNode(_component_bc_reactive_style, null, {
        default: withCtx(() => [
          createTextVNode(' .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-runnable-track { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height) + 'px; } .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-track { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height) + 'px; } .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-thumb { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height * 2) + "px; width: " + toDisplayString(_ctx.height * 2) + "px; margin-top: -" + toDisplayString(_ctx.height / 2) + 'px; } .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-thumb { border-radius: ' + toDisplayString(_ctx.rounded ? "9999px" : 0) + "; height: " + toDisplayString(_ctx.height * 2) + "px; width: " + toDisplayString(_ctx.height * 2) + "px; margin-top: -" + toDisplayString(_ctx.height / 2) + 'px; } .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + ' ); } .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + ' ); } .bc-app-theme-dark .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-webkit-slider-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + '-dark ); } .bc-app-theme-dark .bc-slider[data-slider-id="' + toDisplayString($data.id) + '"] input[type="range"]::-moz-range-thumb { background: var(--' + toDisplayString(_ctx.makeUiColorVariant(_ctx.color, _ctx.variant)) + "-dark ); } ", 1)
        ]),
        _: 1
      })
    ]),
    _: 1
  }, 8, ["data-name", "data-slider-id", "inert", "display", "class", "style"]);
}
const BcSlider = /* @__PURE__ */ _export_sfc(_sfc_main$u, [["render", _sfc_render$u]]);
BcSlider.install = (Vue) => {
  Vue.component(BcSlider.name, BcSlider);
};
const DEFAULT_LABELS$7 = {
  dismiss: "Close"
};
const _sfc_main$t = {
  name: "BcSnackbar",
  mixins: [
    methods
  ],
  data() {
    return {
      message: null,
      timer: null,
      baseCss: this.componentBaseCss("snackbar")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$7,
        ...this.labels
      };
    },
    componentCssClasses() {
      const bottom = this.bottom;
      const message = this.message;
      const baseCss = this.baseCss;
      const offset = this.offset;
      return [
        baseCss,
        this.makeUiColorVariant(message ? message.color : "primary", message ? message.variant : "solid"),
        this.makeElevation(this.elevation),
        this.makeFontSize(this.size),
        this.makeBorderRadius(this.roundness),
        bottom ? message ? "bottom-0" : `${baseCss}-bottom-hidden` : message ? "top-0" : `${baseCss}-top-hidden`,
        bottom ? offset === 0 ? "border-noround-bottom" : null : offset === 0 ? "border-noround-top" : null,
        "transition-all",
        "transition-duration-200",
        "transition-ease-in-out",
        "fixed",
        "left-50",
        "-translate-x-50",
        "select-none",
        `my-${offset}`
      ];
    },
    componentStyles() {
      return {
        width: this.width,
        zIndex: this.zIndex
      };
    }
  },
  props: {
    bottom: {
      type: Boolean,
      default: true
    },
    dismissIcon: {
      type: String,
      default: "close-circle-outline"
    },
    elevation: {
      type: String,
      default: "xl"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    offset: {
      type: Number,
      default: 3
    },
    padding: {
      type: Array,
      default() {
        return ["p-2"];
      }
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "sm"
    },
    width: {
      type: String,
      default: "260px"
    },
    zIndex: {
      type: Number,
      default: 1e3
    }
  },
  watch: {
    message() {
      clearTimeout(this.timer);
      if (this.message && this.message.autoCloseDelay) {
        this.timer = this.sleep(this.message.autoCloseDelay).then(this.dismiss);
      }
    }
  },
  created() {
    this.bind();
  },
  methods: {
    bind() {
      this.$emitter.on("bc-snackbar:message", (data) => {
        this.message = data;
      });
    },
    dismiss() {
      this.message = null;
    }
  }
};
const _hoisted_1$e = ["tabindex", "title", "aria-label"];
function _sfc_render$t(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyles)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, {
        role: "none",
        "y-align": "middle"
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, { role: "none" }, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_cell, {
                role: "status",
                "aria-live": $data.message && $data.message.color === "danger" ? "assertive" : "polite",
                "aria-atomic": "true",
                textContent: toDisplayString($data.message ? $data.message.message : null),
                class: normalizeClass([$props.padding, "text-left"])
              }, null, 8, ["aria-live", "textContent", "class"]),
              createVNode(_component_bc_table_layout_cell, {
                role: "none",
                class: normalizeClass([$props.padding, `${$data.baseCss}-icon-cell`, "text-center"])
              }, {
                default: withCtx(() => [
                  createElementVNode("button", {
                    type: "button",
                    tabindex: $data.message ? null : -1,
                    title: $options.currentLabels.dismiss,
                    "aria-label": $options.currentLabels.dismiss,
                    class: normalizeClass([`${$data.baseCss}-dismiss`, "cursor-pointer"]),
                    onClick: _cache[0] || (_cache[0] = (...args) => $options.dismiss && $options.dismiss(...args))
                  }, [
                    createVNode(_component_bc_icon, {
                      name: $props.dismissIcon,
                      provider: $props.iconProvider
                    }, null, 8, ["name", "provider"])
                  ], 10, _hoisted_1$e)
                ]),
                _: 1
              }, 8, ["class"])
            ]),
            _: 1
          })
        ]),
        _: 1
      })
    ]),
    _: 1
  }, 8, ["class", "style"]);
}
const BcSnackbar = /* @__PURE__ */ _export_sfc(_sfc_main$t, [["render", _sfc_render$t]]);
BcSnackbar.install = (Vue) => {
  Vue.component(BcSnackbar.name, BcSnackbar);
};
const _sfc_main$s = {
  name: "BcSplitBtn",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-split-btn-${this.uuid()}`,
      expanded: false,
      // the buttons' width, measured on opening: the default width of the items (their content would widen the panel)
      anchorWidth: null,
      hideEvent: "bc-split-btn:hide",
      // type-ahead: the letters typed in the last 500 ms
      typed: "",
      typedTimeout: null,
      // increased by every focusItem() call
      focusRequest: 0,
      baseCss: this.componentBaseCss("split-btn")
    };
  },
  watch: {
    expanded(value) {
      if (value) {
        return;
      }
      const menu = this.getMenuElement();
      if (menu && menu.contains(document.activeElement)) {
        this.focusToggle();
      }
    }
  },
  computed: {
    menuId() {
      return `${this.id}-menu`;
    },
    componentStyles() {
      return {
        width: this.width
      };
    },
    headerIcon() {
      if (this.updateLabelOnValueUpdate) {
        return this.iconHeader ? this.items.find((item) => item.value === this.value).iconLeft : null;
      } else {
        return this.iconHeader ? this.items[0].iconLeft : null;
      }
    },
    label() {
      const items = this.items;
      const index = items.findIndex((item) => item.value === this.value);
      return items[this.updateLabelOnValueUpdate ? index : 0].title;
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? null : ["align-middle"],
        this.disabled && !this.inert ? "disabled" : null
      ];
    },
    innerWrapperCssClasses() {
      return [
        `${this.baseCss}-inner-wrapper`,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness)
      ];
    },
    btnCssClasses() {
      return [
        this.makeBorderRadius(this.roundness),
        "border-noround-right"
      ];
    },
    splitCssClasses() {
      return [
        this.makeBorderRadius(this.roundness),
        "border-noround-left"
      ];
    }
  },
  emits: [
    "update:value"
  ],
  props: {
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "sm"
    },
    fontWeight: {
      type: String,
      default: "medium"
    },
    iconCollapse: {
      type: String,
      default: "chevron-up"
    },
    iconExpand: {
      type: String,
      default: "chevron-down"
    },
    iconHeader: {
      type: Boolean,
      default: false
    },
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    itemsDropdownWidth: {
      type: String
    },
    itemsZIndex: {
      type: Number,
      default: 1100
    },
    roundness: {
      type: String,
      default: "full"
    },
    size: {
      type: String,
      default: "sm"
    },
    toggleLabel: {
      type: String,
      default: "More options"
    },
    updateLabelOnValueUpdate: {
      type: Boolean,
      default: true
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: "solid"
    },
    value: {
      type: String,
      required: true
    },
    width: {
      type: String
    }
  },
  mounted() {
    this.bind();
  },
  unmounted() {
    this.unbind();
    clearTimeout(this.typedTimeout);
  },
  methods: {
    // the popover closes on outside clicks and Escape; the event closes the other split buttons' items
    bind() {
      this.$emitter.on(this.hideEvent, this.hideDropdown);
    },
    unbind() {
      this.$emitter.off(this.hideEvent, this.hideDropdown);
    },
    onClick(value) {
      this.$emit("update:value", value || this.value);
      this.hideDropdown();
    },
    ifItemIcons(position) {
      return this.items.filter((item) => item[position]).length > 0;
    },
    // focusIndex: the item to focus once the menu is shown, -1 for the menu itself (a mouse click)
    toggle($event, focusIndex) {
      const expanded = this.expanded;
      if (!expanded) {
        const wrapper = this.$el.querySelector(`[data-split-btn='${this.id}']`);
        this.anchorWidth = wrapper ? `${wrapper.getBoundingClientRect().width}px` : null;
      }
      this.$emitter.emit("bc-split-btn:hide");
      this.expanded = !expanded;
      if (this.expanded) {
        const keyboard = $event && $event.detail === 0;
        this.focusItem(focusIndex !== void 0 ? focusIndex : keyboard ? this.nextEnabledIndex(-1, 1) : -1);
      }
    },
    itemId(index) {
      return `${this.id}-item-${index}`;
    },
    isItemDisabled(item) {
      return Boolean(item.disabled || item.inert);
    },
    // the next enabled item from index in direction (1 or -1), wrapping around; -1 when there is none
    nextEnabledIndex(index, direction) {
      const count = this.items.length;
      for (let step = 1; step <= count; step++) {
        const next = (index + direction * step + count * 2) % count;
        if (!this.isItemDisabled(this.items[next])) {
          return next;
        }
      }
      return -1;
    },
    getMenuElement() {
      return this.$refs.menu ? this.$refs.menu.$el : null;
    },
    getFocusedIndex() {
      return this.items.findIndex((item, index) => document.activeElement?.id === this.itemId(index));
    },
    // the list and the list items are table layouts: their table/row/cell roles would break the menu's structure
    syncMenuRoles() {
      const menu = this.getMenuElement();
      if (!menu) {
        return;
      }
      menu.querySelectorAll('[role="table"], [role="row"], [role="cell"]').forEach((element) => element.setAttribute("role", "none"));
    },
    // the popover's panel is hidden until it is positioned (hiding it again blurs what was focused): wait for that
    focusItem(index, attempts = 20) {
      const request = ++this.focusRequest;
      const attempt = (remaining) => {
        if (request !== this.focusRequest || !this.expanded) {
          return;
        }
        const popover = this.$refs.popover;
        const ready = popover && popover.isVisible && popover.positioned;
        const element = index > -1 ? document.getElementById(this.itemId(index)) : this.getMenuElement();
        if (ready && element) {
          this.syncMenuRoles();
          element.focus({ preventScroll: true });
        }
        if ((!ready || document.activeElement !== element) && remaining > 1) {
          setTimeout(() => attempt(remaining - 1), 30);
        }
      };
      attempt(attempts);
    },
    focusToggle() {
      const toggle = this.$el.querySelector(`.${this.baseCss}-split-cell .bc-btn`);
      if (toggle) {
        toggle.focus({ preventScroll: true });
      }
    },
    onItemHover(index) {
      if (!this.isItemDisabled(this.items[index]) && this.getFocusedIndex() !== index) {
        this.focusItem(index);
      }
    },
    // Enter/Space open through the click they cause; the arrow keys open with the first/last item focused
    onToggleKeyDown($event) {
      if (!["ArrowDown", "ArrowUp"].includes($event.key) || !this.items.length) {
        return;
      }
      $event.preventDefault();
      const index = $event.key === "ArrowDown" ? this.nextEnabledIndex(-1, 1) : this.nextEnabledIndex(this.items.length, -1);
      if (this.expanded) {
        this.focusItem(index);
      } else {
        this.toggle(null, index);
      }
    },
    onMenuKeyDown($event) {
      const count = this.items.length;
      const current = this.getFocusedIndex();
      switch ($event.key) {
        case "ArrowDown":
          $event.preventDefault();
          this.focusItem(this.nextEnabledIndex(current, 1));
          break;
        case "ArrowUp":
          $event.preventDefault();
          this.focusItem(this.nextEnabledIndex(current === -1 ? count : current, -1));
          break;
        case "Home":
          $event.preventDefault();
          this.focusItem(this.nextEnabledIndex(-1, 1));
          break;
        case "End":
          $event.preventDefault();
          this.focusItem(this.nextEnabledIndex(count, -1));
          break;
        case "Enter":
        case " ":
          $event.preventDefault();
          if (current > -1 && !this.isItemDisabled(this.items[current])) {
            this.onClick(this.items[current].value);
          }
          break;
        case "Escape":
          $event.preventDefault();
          this.hideDropdown();
          break;
        case "Tab":
          this.hideDropdown();
          break;
        default:
          if ($event.key.length === 1 && !$event.ctrlKey && !$event.metaKey && !$event.altKey) {
            this.typeAhead($event.key, current);
          }
      }
    },
    // the next item whose title starts with the typed letters; a repeated letter cycles through its items
    typeAhead(key, current) {
      clearTimeout(this.typedTimeout);
      this.typedTimeout = setTimeout(() => {
        this.typed = "";
      }, 500);
      const typed = this.typed + key.toLowerCase();
      const repeated = typed.split("").every((letter) => letter === typed[0]);
      this.typed = typed;
      const search = repeated ? typed[0] : typed;
      const start = repeated || current === -1 ? current + 1 : current;
      const count = this.items.length;
      for (let step = 0; step < count; step++) {
        const index = (start + step) % count;
        const item = this.items[index];
        if (!this.isItemDisabled(item) && String(item.title || "").toLowerCase().startsWith(search)) {
          this.focusItem(index);
          return;
        }
      }
    },
    hideDropdown() {
      this.expanded = false;
    }
  }
};
function _sfc_render$s(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_list_item_icon = resolveComponent("bc-list-item-icon");
  const _component_bc_list_item_content_title = resolveComponent("bc-list-item-content-title");
  const _component_bc_list_item_content_sub_title = resolveComponent("bc-list-item-content-sub-title");
  const _component_bc_list_item_content = resolveComponent("bc-list-item-content");
  const _component_bc_list_item = resolveComponent("bc-list-item");
  const _component_bc_list = resolveComponent("bc-list");
  const _component_bc_card_text = resolveComponent("bc-card-text");
  const _component_bc_popover = resolveComponent("bc-popover");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    display: $props.block ? "block" : "inline-block",
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyles)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_container, {
        "data-split-btn": $data.id,
        class: normalizeClass($options.innerWrapperCssClasses)
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout, null, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_row, null, {
                default: withCtx(() => [
                  createVNode(_component_bc_table_layout_cell, {
                    class: normalizeClass([`${$data.baseCss}-btn-cell`])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_btn, {
                        onClick: _cache[0] || (_cache[0] = ($event) => $options.onClick()),
                        "icon-left": $options.headerIcon,
                        color: $props.color,
                        "font-weight": $props.fontWeight,
                        size: $props.size,
                        uppercase: $props.uppercase,
                        variant: $props.variant,
                        elevation: "none",
                        roundness: "none",
                        block: "",
                        class: normalizeClass($options.btnCssClasses)
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString($options.label), 1)
                        ]),
                        _: 1
                      }, 8, ["icon-left", "color", "font-weight", "size", "uppercase", "variant", "class"])
                    ]),
                    _: 1
                  }, 8, ["class"]),
                  createVNode(_component_bc_table_layout_cell, {
                    class: normalizeClass([`${$data.baseCss}-split-cell`])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_btn, {
                        onClick: withModifiers($options.toggle, ["prevent", "stop"]),
                        onKeydown: $options.onToggleKeyDown,
                        "aria-label": $props.toggleLabel,
                        "aria-haspopup": "menu",
                        "aria-expanded": $data.expanded ? "true" : "false",
                        "aria-controls": $props.items.length ? $options.menuId : null,
                        color: $props.color,
                        size: $props.size,
                        variant: $props.variant,
                        elevation: "none",
                        roundness: "none",
                        block: "",
                        class: normalizeClass($options.splitCssClasses),
                        "icon-provider": $props.iconsProvider,
                        icon: $data.expanded ? $props.iconCollapse : $props.iconExpand
                      }, null, 8, ["onClick", "onKeydown", "aria-label", "aria-expanded", "aria-controls", "color", "size", "variant", "class", "icon-provider", "icon"])
                    ]),
                    _: 1
                  }, 8, ["class"])
                ]),
                _: 1
              })
            ]),
            _: 1
          }),
          $props.items.length ? (openBlock(), createBlock(_component_bc_popover, {
            key: 0,
            ref: "popover",
            trigger: "manual",
            placement: "bottom-end",
            "match-anchor-width": "",
            offset: 4,
            visible: $data.expanded,
            anchor: `[data-split-btn='${$data.id}']`,
            width: $props.itemsDropdownWidth || $data.anchorWidth,
            "z-index": $props.itemsZIndex,
            elevation: $props.elevation,
            disabled: $props.disabled || $props.inert,
            class: normalizeClass([`${$data.baseCss}-dropdown`]),
            "onUpdate:visible": _cache[1] || (_cache[1] = ($event) => $data.expanded = $event)
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_card_text, {
                padding: [],
                "x-align": "left"
              }, {
                default: withCtx(() => [
                  createVNode(_component_bc_list, {
                    ref: "menu",
                    id: $options.menuId,
                    role: "menu",
                    tabindex: "-1",
                    "aria-label": $props.toggleLabel,
                    divider: "",
                    hoverable: "",
                    class: normalizeClass([`${$data.baseCss}-menu`, "outline-none"]),
                    onKeydown: $options.onMenuKeyDown
                  }, {
                    default: withCtx(() => [
                      (openBlock(true), createElementBlock(Fragment, null, renderList($props.items, (item, index) => {
                        return openBlock(), createBlock(_component_bc_list_item, {
                          key: index,
                          id: $options.itemId(index),
                          role: "menuitem",
                          tabindex: "-1",
                          "aria-disabled": $options.isItemDisabled(item) ? "true" : null,
                          disabled: item.disabled,
                          inert: item.inert,
                          class: normalizeClass([`${$data.baseCss}-item`, "outline-none", $props.disabled || $props.inert ? null : "cursor-pointer"]),
                          onClick: ($event) => $options.onClick(item.value),
                          onMousemove: ($event) => $options.onItemHover(index)
                        }, {
                          default: withCtx(() => [
                            $options.ifItemIcons("iconLeft") ? (openBlock(), createBlock(_component_bc_list_item_icon, { key: 0 }, {
                              default: withCtx(() => [
                                createVNode(_component_bc_icon, {
                                  provider: $props.iconsProvider,
                                  name: item.iconLeft || "home",
                                  class: normalizeClass([!item.iconLeft ? "invisible" : null])
                                }, null, 8, ["provider", "name", "class"])
                              ]),
                              _: 2
                            }, 1024)) : createCommentVNode("", true),
                            createVNode(_component_bc_list_item_content, null, {
                              default: withCtx(() => [
                                item.title ? (openBlock(), createBlock(_component_bc_list_item_content_title, {
                                  key: 0,
                                  textContent: toDisplayString(item.title)
                                }, null, 8, ["textContent"])) : createCommentVNode("", true),
                                item.subTitle ? (openBlock(), createBlock(_component_bc_list_item_content_sub_title, {
                                  key: 1,
                                  textContent: toDisplayString(item.subTitle)
                                }, null, 8, ["textContent"])) : createCommentVNode("", true)
                              ]),
                              _: 2
                            }, 1024),
                            $options.ifItemIcons("iconRight") ? (openBlock(), createBlock(_component_bc_list_item_icon, { key: 1 }, {
                              default: withCtx(() => [
                                createVNode(_component_bc_icon, {
                                  provider: $props.iconsProvider,
                                  name: item.iconRight || "home",
                                  class: normalizeClass([!item.iconRight ? "invisible" : null])
                                }, null, 8, ["provider", "name", "class"])
                              ]),
                              _: 2
                            }, 1024)) : createCommentVNode("", true)
                          ]),
                          _: 2
                        }, 1032, ["id", "aria-disabled", "disabled", "inert", "class", "onClick", "onMousemove"]);
                      }), 128))
                    ]),
                    _: 1
                  }, 8, ["id", "aria-label", "class", "onKeydown"])
                ]),
                _: 1
              })
            ]),
            _: 1
          }, 8, ["visible", "anchor", "width", "z-index", "elevation", "disabled", "class"])) : createCommentVNode("", true)
        ]),
        _: 1
      }, 8, ["data-split-btn", "class"])
    ]),
    _: 1
  }, 8, ["display", "inert", "class", "style"]);
}
const BcSplitBtn = /* @__PURE__ */ _export_sfc(_sfc_main$s, [["render", _sfc_render$s]]);
BcSplitBtn.install = (Vue) => {
  Vue.component(BcSplitBtn.name, BcSplitBtn);
};
const _sfc_main$r = {
  name: "BcSparklines",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("sparklines")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss
      ];
    }
  },
  props: {
    color: {
      type: String,
      default: "#ababab"
    },
    height: {
      type: String,
      default: "128px"
    },
    series: {
      type: Array,
      default: () => {
        return [];
      }
    },
    strokeWidth: {
      type: Number,
      default: 1
    },
    width: {
      type: String,
      default: "100%"
    }
  },
  watch: {
    series() {
      this.draw();
    }
  },
  mounted() {
    this.draw();
  },
  methods: {
    draw() {
      let max = -99999999;
      let min = 99999999;
      let x = 0;
      let height;
      let width;
      let offset;
      const svg = this.$el.querySelector("svg");
      const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      if (!this.series.length) {
        return;
      }
      this.$nextTick(() => {
        svg.innerHTML = "";
        this.series.forEach((n) => {
          if (n !== "") {
            let y = parseInt(n, 10);
            let pt = svg.createSVGPoint();
            pt.x = x;
            pt.y = y;
            polyline.points.appendItem(pt);
            max = Math.max(max, y);
            min = Math.min(min, y);
            x = x + 1;
          }
        });
        height = max - min + 1;
        width = x;
        offset = height + min * 2;
        polyline.setAttribute("stroke", this.color);
        polyline.setAttribute("stroke-width", this.strokeWidth);
        polyline.setAttribute("fill", "none");
        polyline.setAttribute("transform", "matrix(1 0 0 -1 0 " + offset + ")");
        svg.appendChild(polyline);
        svg.setAttribute("viewBox", "0 " + min + " " + width + " " + height);
        svg.setAttribute("preserveAspectRatio", "none");
      });
    }
  }
};
const _hoisted_1$d = ["width", "height"];
function _sfc_render$r(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      (openBlock(), createElementBlock("svg", {
        "xmlns:xlink": "http://www.w3.org/1999/xlink",
        "xmlns:ev": "http://www.w3.org/2001/xml-events",
        "stroke-width": 0.1,
        width: $props.width,
        height: $props.height
      }, null, 8, _hoisted_1$d))
    ]),
    _: 1
  }, 8, ["class"]);
}
const BcSparklines = /* @__PURE__ */ _export_sfc(_sfc_main$r, [["render", _sfc_render$r]]);
BcSparklines.install = (Vue) => {
  Vue.component(BcSparklines.name, BcSparklines);
};
const DEFAULT_LABELS$6 = {
  toggle: "Actions"
};
const _sfc_main$q = {
  name: "BcSpeedDial",
  mixins: [
    methods
  ],
  data() {
    return {
      id: this.uuid(),
      expanded: false,
      dimensions: null,
      eventHide: "bc-speed-dial:hide",
      baseCss: this.componentBaseCss("speed-dial")
    };
  },
  watch: {
    "$route.path"() {
      this.hide();
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$6,
        ...this.labels
      };
    },
    triggerItemCssClasses() {
      return [
        this.itemsPadding,
        this.expanded && this.rotateIconOnExpand ? this.xAlign === "right" ? "-rotate-45" : "rotate-45" : null,
        "transition-all",
        "transition-duration-300",
        "pointer-events-all"
      ];
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.position,
        this.isPositionNonStaticCssClasses,
        `${baseCss}-${this.xAlign}`,
        `${baseCss}-${this.yAlign}`,
        "select-none",
        "pointer-events-none",
        "transition-all",
        "transition-duration-300"
      ];
    },
    isPositionNonStaticCssClasses() {
      const cssClasses = [];
      const xAlign = this.xAlign;
      const yAlign = this.yAlign;
      if (this.position !== "static") {
        cssClasses.push(["left", "right"].includes(xAlign) ? `${xAlign}-0` : ["left-50", "-translate-left-50"]);
        cssClasses.push(["top", "bottom"].includes(yAlign) ? `${yAlign}-0` : ["top-50", "-translate-y-50"]);
      }
      return cssClasses;
    },
    listCssClasses() {
      const xAlignToFlex = {
        left: "start",
        center: "center",
        right: "end"
      };
      const xAlign = this.xAlign;
      return [
        this.vertical ? "flex-column" : xAlign === "right" ? "flex-row-reverse" : "flex-row",
        `align-items-${xAlignToFlex[xAlign]}`,
        `justify-content-${xAlign}`,
        "flex"
      ];
    },
    itemCssClasses() {
      return [
        this.expanded ? ["scale-1", "opacity-100", "pointer-events-all", this.itemsPadding] : ["pointer-events-none", "scale-0", "opacity-0", "clip-0", "absolute"],
        "transition-all",
        "transition-duration-200",
        "overflow-hidden"
      ];
    },
    componentStyle() {
      return {
        zIndex: this.zIndex
      };
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    elevation: {
      type: String,
      default: "md"
    },
    icon: {
      type: String,
      default: "plus"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    itemsPadding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    position: {
      type: String,
      default: "static"
    },
    rotateIconOnExpand: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: "full"
    },
    size: {
      type: String,
      default: "sm"
    },
    variant: {
      type: String,
      default: "solid"
    },
    vertical: {
      type: Boolean,
      default: false
    },
    xAlign: {
      type: String,
      default: "left"
      // 'left', 'center', 'right'
    },
    yAlign: {
      // @todo
      type: String,
      default: "top"
      // 'top', 'middle', 'bottom'
    },
    zIndex: {
      type: Number,
      default: 1e3
    }
  },
  mounted() {
    this.init();
  },
  beforeUnmount() {
    document.removeEventListener("click", this.documentClick);
  },
  methods: {
    init() {
      document.addEventListener("click", this.documentClick);
      this.dimensions = `${this.$el.querySelector("li:first-of-type").getBoundingClientRect().height}px`;
      this.$emitter.on(this.eventHide, (id) => {
        id !== this.id ? this.hide() : null;
      });
    },
    toggle() {
      this.$emitter.emit(this.eventHide, this.id);
      this.$nextTick(() => {
        this.expanded = !this.expanded;
      });
    },
    hide() {
      this.expanded = false;
    },
    itemStyle(index) {
      const itemsLength = this.items.length;
      const percentage = this.percentage(index, itemsLength);
      const delay = percentage * itemsLength;
      return {
        transitionDelay: `.${delay}s`,
        width: this.expanded ? this.dimensions : 0,
        height: this.expanded ? this.dimensions : 0
      };
    },
    documentClick() {
      this.hide();
    },
    onItemClick($event) {
      this.$emit("item-click", $event);
      this.hide();
    }
  }
};
const _hoisted_1$c = ["inert"];
function _sfc_render$q(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    onClick: _cache[0] || (_cache[0] = withModifiers(() => {
    }, ["stop", "prevent"])),
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      createElementVNode("ul", {
        class: normalizeClass($options.listCssClasses)
      }, [
        createElementVNode("li", {
          class: normalizeClass($options.triggerItemCssClasses)
        }, [
          createVNode(_component_bc_btn, {
            onClick: $options.toggle,
            title: $props.label,
            "aria-label": $props.label || $options.currentLabels.toggle,
            "aria-expanded": $data.expanded ? "true" : "false",
            roundness: $props.roundness,
            color: $props.color,
            "icon-provider": $props.iconProvider,
            variant: $props.variant,
            icon: $props.icon,
            elevation: $props.elevation,
            size: $props.size
          }, null, 8, ["onClick", "title", "aria-label", "aria-expanded", "roundness", "color", "icon-provider", "variant", "icon", "elevation", "size"])
        ], 2),
        (openBlock(true), createElementBlock(Fragment, null, renderList($props.items, (item, index) => {
          return openBlock(), createElementBlock("li", {
            inert: !$data.expanded,
            class: normalizeClass($options.itemCssClasses),
            style: normalizeStyle($options.itemStyle(index))
          }, [
            createVNode(_component_bc_btn, {
              onClick: ($event) => $options.onItemClick(item),
              title: item.label,
              roundness: item.roundness || $props.roundness,
              color: item.color || $props.color,
              "icon-provider": item.iconProvider || $props.iconProvider,
              variant: item.variant || $props.variant,
              icon: item.icon,
              elevation: item.elevation || $props.elevation,
              size: item.size || $props.size
            }, null, 8, ["onClick", "title", "roundness", "color", "icon-provider", "variant", "icon", "elevation", "size"])
          ], 14, _hoisted_1$c);
        }), 256))
      ], 2)
    ]),
    _: 1
  }, 8, ["class", "style"]);
}
const BcSpeedDial = /* @__PURE__ */ _export_sfc(_sfc_main$q, [["render", _sfc_render$q]]);
BcSpeedDial.install = (Vue) => {
  Vue.component(BcSpeedDial.name, BcSpeedDial);
};
const DEFAULT_LABELS$5 = {
  pane: "pane {index}",
  separator: "Resize {pane}"
};
const COLLAPSED_SIZE = 0.01;
const _sfc_main$p = {
  name: "BcSplitter",
  mixins: [
    methods
  ],
  provide() {
    return {
      bcSplitter: this
    };
  },
  data() {
    return {
      id: `bc-splitter-${this.uuid()}`,
      baseCss: this.componentBaseCss("splitter"),
      // { id, element (), props () } per pane, in DOM order
      panes: [],
      // the panes' sizes in %, in the panes' order
      currentSizes: [],
      // the size a collapsed pane had, by pane id, to restore on expanding
      collapsedSizes: {},
      // the gutter being dragged: { index, start, startSizes, available, sizes, frame }
      drag: null,
      // lazy: the dragged gutter's position (px from the start), shown as a line
      guide: null,
      syncScheduled: false
    };
  },
  emits: [
    "pane-collapse",
    "pane-expand",
    "resize",
    "resize-end",
    "resize-start",
    "update:sizes"
  ],
  watch: {
    sizes: {
      deep: true,
      handler(sizes) {
        if (this.isValidSizes(sizes) && !this.isSameSizes(sizes, this.currentSizes)) {
          this.currentSizes = this.normalize(sizes);
        }
      }
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$5,
        ...this.labels
      };
    },
    gutterTotal() {
      return this.gutterSize * Math.max(0, this.panes.length - 1);
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        `${baseCss}-${this.horizontal ? "horizontal" : "vertical"}`,
        this.drag ? `${baseCss}-dragging` : null,
        this.disabled ? `${baseCss}-disabled` : null,
        "flex",
        this.horizontal ? "flex-column" : "flex-row",
        "relative",
        "overflow-hidden"
      ];
    },
    componentStyle() {
      const color = this.color;
      return {
        // without a height it fills its parent (a pane, for nested splitters): stacked panes need a definite height
        height: this.height || "100%",
        "--bc-splitter-gutter-size": `${this.gutterSize}px`,
        "--bc-splitter-accent-light": `var(--bg-${color}-solid)`,
        "--bc-splitter-accent-dark": `var(--bg-${color}-solid-dark)`
      };
    },
    guideStyle() {
      const position = `${this.guide}px`;
      return this.horizontal ? { top: position } : { left: position };
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    gutterSize: {
      type: Number,
      default: 8
    },
    height: {
      type: String
    },
    horizontal: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    keyboardStep: {
      type: Number,
      default: 5
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    lazy: {
      type: Boolean,
      default: false
    },
    pushOtherPanes: {
      type: Boolean,
      default: false
    },
    sizes: {
      type: Array
    }
  },
  beforeUnmount() {
    this.stopDrag();
  },
  methods: {
    // panes (bc-splitter-pane) register themselves once mounted; kept in DOM order (v-if/v-for can mount them in any order)
    registerPane(pane) {
      this.panes.push(pane);
      this.panes.sort((a, b) => a.element().compareDocumentPosition(b.element()) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
      this.initSizes();
    },
    unregisterPane(pane) {
      this.panes = this.panes.filter((item) => item.id !== pane.id);
      delete this.collapsedSizes[pane.id];
      this.initSizes();
    },
    paneIndex(id) {
      return this.panes.findIndex((pane) => pane.id === id);
    },
    limits(index) {
      const props = this.panes[index].props();
      return {
        min: props.min != null ? props.min : 0,
        max: props.max != null ? props.max : 100
      };
    },
    isValidSizes(sizes) {
      return Array.isArray(sizes) && sizes.length === this.panes.length && sizes.every((size) => typeof size === "number" && !isNaN(size));
    },
    isSameSizes(a, b) {
      return a.length === b.length && a.every((size, index) => Math.abs(size - b[index]) < 1e-3);
    },
    // the panes' own size props, the rest shared equally
    initialSizes() {
      const given = this.panes.map((pane) => pane.props().size);
      const fixed = given.filter((size) => size != null);
      const share = (100 - fixed.reduce((sum, size) => sum + size, 0)) / Math.max(1, given.length - fixed.length);
      return this.normalize(given.map((size) => size != null ? size : share));
    },
    // the v-model, else the initial sizes; the v-model then gets the sizes in use, once all panes of this render are in
    initSizes() {
      this.currentSizes = this.isValidSizes(this.sizes) ? this.normalize(this.sizes) : this.initialSizes();
      if (!this.syncScheduled) {
        this.syncScheduled = true;
        this.$nextTick(() => {
          this.syncScheduled = false;
          if (!Array.isArray(this.sizes) || !this.isSameSizes(this.sizes, this.currentSizes)) {
            this.$emit("update:sizes", this.currentSizes.slice());
          }
        });
      }
    },
    // within each pane's min/max (collapsed panes keep 0), adding up to 100
    normalize(sizes) {
      const clamp2 = (size, index) => {
        const { min, max } = this.limits(index);
        return size < COLLAPSED_SIZE && this.panes[index].props().collapsible ? 0 : Math.min(max, Math.max(min, size));
      };
      let result = sizes.map(clamp2);
      for (let pass = 0; pass < 5; pass++) {
        const total = result.reduce((sum, size) => sum + size, 0);
        if (!total || Math.abs(total - 100) < 1e-3) {
          break;
        }
        result = result.map((size, index) => clamp2(size * 100 / total, index));
      }
      return result;
    },
    // the size style of a pane: its share of the space the gutters leave
    paneStyle(index) {
      const size = index > -1 && this.currentSizes[index] != null ? this.currentSizes[index] : 100 / Math.max(1, this.panes.length);
      return {
        [this.horizontal ? "height" : "width"]: `calc((100% - ${this.gutterTotal}px) * ${size / 100})`
      };
    },
    isCollapsed(index) {
      return index > -1 && this.currentSizes[index] != null && this.currentSizes[index] < COLLAPSED_SIZE;
    },
    // moving the gutter before pane `index` by delta %: the pane next to it on one side grows (up to its max), the other
    // side shrinks (down to the mins; with push-other-panes the next panes further away give way too)
    applyDelta(sizes, index, delta) {
      const result = sizes.slice();
      const all = this.pushOtherPanes;
      const before = [];
      const after = [];
      for (let i = index - 1; i >= 0 && (all || !before.length); i--) {
        before.push(i);
      }
      for (let i = index; i < result.length && (all || !after.length); i++) {
        after.push(i);
      }
      const [growing, shrinking] = delta > 0 ? [before[0], after] : [after[0], before];
      let amount = Math.min(Math.abs(delta), this.limits(growing).max - result[growing]);
      let taken = 0;
      shrinking.forEach((i) => {
        const take = Math.max(0, Math.min(result[i] - this.limits(i).min, amount - taken));
        result[i] -= take;
        taken += take;
      });
      result[growing] += taken;
      return result;
    },
    commitSizes(sizes) {
      if (this.isSameSizes(sizes, this.currentSizes)) {
        return;
      }
      this.currentSizes = sizes;
      this.$emit("resize", sizes.slice());
      this.$emit("update:sizes", sizes.slice());
    },
    // the gutter before pane `index` (rendered by that pane)
    gutterAttrs(index) {
      const previous = index - 1;
      const { min, max } = this.limits(previous);
      const label = this.panes[previous].props().label || this.currentLabels.pane.replace("{index}", index);
      return {
        role: "separator",
        tabindex: this.disabled ? -1 : 0,
        "aria-orientation": this.horizontal ? "horizontal" : "vertical",
        "aria-valuenow": Math.round(this.currentSizes[previous] || 0),
        "aria-valuemin": min,
        "aria-valuemax": max,
        "aria-controls": this.panes[previous].id,
        "aria-label": this.currentLabels.separator.replace("{pane}", label),
        "aria-disabled": this.disabled ? "true" : null
      };
    },
    gutterCssClasses(index) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-gutter`,
        this.drag && this.drag.index === index ? `${baseCss}-gutter-active` : null,
        "relative",
        "flex",
        "align-items-center",
        "justify-content-center"
      ];
    },
    startResize(index, $event) {
      if (this.disabled || this.inert || $event.pointerType === "mouse" && $event.button !== 0) {
        return;
      }
      $event.preventDefault();
      const gutter = $event.currentTarget;
      const rect = this.$el.getBoundingClientRect();
      gutter.setPointerCapture($event.pointerId);
      gutter.focus({ preventScroll: true });
      this.drag = {
        index,
        gutter,
        start: this.horizontal ? $event.clientY : $event.clientX,
        startSizes: this.currentSizes.slice(),
        available: Math.max(1, (this.horizontal ? rect.height : rect.width) - this.gutterTotal),
        sizes: null,
        frame: null
      };
      gutter.addEventListener("pointermove", this.onResizeMove);
      gutter.addEventListener("lostpointercapture", this.endResize);
      this.$emit("resize-start", this.currentSizes.slice());
    },
    onResizeMove($event) {
      const drag = this.drag;
      if (!drag) {
        return;
      }
      const delta = ((this.horizontal ? $event.clientY : $event.clientX) - drag.start) / drag.available * 100;
      drag.sizes = this.applyDelta(drag.startSizes, drag.index, delta);
      if (this.lazy) {
        const before = drag.sizes.slice(0, drag.index).reduce((sum, size) => sum + size, 0);
        this.guide = before / 100 * drag.available + this.gutterSize * (drag.index - 1) + this.gutterSize / 2;
        return;
      }
      if (!drag.frame) {
        drag.frame = requestAnimationFrame(() => {
          drag.frame = null;
          if (this.drag === drag && drag.sizes) {
            this.currentSizes = drag.sizes;
            this.$emit("resize", drag.sizes.slice());
          }
        });
      }
    },
    endResize() {
      const drag = this.drag;
      if (!drag) {
        return;
      }
      this.stopDrag();
      const sizes = drag.sizes || drag.startSizes;
      this.currentSizes = sizes;
      this.$emit("resize-end", sizes.slice());
      if (!this.isSameSizes(sizes, drag.startSizes)) {
        this.$emit("update:sizes", sizes.slice());
      }
    },
    stopDrag() {
      const drag = this.drag;
      if (!drag) {
        return;
      }
      cancelAnimationFrame(drag.frame);
      drag.gutter.removeEventListener("pointermove", this.onResizeMove);
      drag.gutter.removeEventListener("lostpointercapture", this.endResize);
      this.drag = null;
      this.guide = null;
    },
    // the WAI-ARIA window splitter pattern: arrows resize the pane before the gutter, Home/End to its min/max, Enter
    // collapses or expands
    onGutterKeyDown(index, $event) {
      if (this.disabled) {
        return;
      }
      const previous = index - 1;
      const { min, max } = this.limits(previous);
      const size = this.currentSizes[previous];
      const deltas = {
        ArrowLeft: -this.keyboardStep,
        ArrowUp: -this.keyboardStep,
        ArrowRight: this.keyboardStep,
        ArrowDown: this.keyboardStep,
        Home: min - size,
        End: max - size
      };
      if ($event.key === "Enter") {
        $event.preventDefault();
        this.toggleCollapse(index);
        return;
      }
      if (deltas[$event.key] == null) {
        return;
      }
      $event.preventDefault();
      this.commitSizes(this.applyDelta(this.currentSizes, index, deltas[$event.key]));
    },
    // a double click or Enter on a gutter: the collapsible pane after it, else the one before it
    toggleCollapse(index) {
      if (this.disabled) {
        return;
      }
      const target = [index, index - 1].find((i) => this.panes[i] && this.panes[i].props().collapsible);
      if (target == null) {
        return;
      }
      if (this.isCollapsed(target)) {
        this.expand(target);
      } else {
        this.collapse(target);
      }
    },
    // the other panes ordered by distance, the next one first
    neighbours(index) {
      return this.panes.map((pane, i) => i).filter((i) => i !== index).sort((a, b) => Math.abs(a - index) - Math.abs(b - index) || b - a);
    },
    collapse(index) {
      if (!this.panes[index] || this.isCollapsed(index)) {
        return;
      }
      const sizes = this.currentSizes.slice();
      let amount = sizes[index];
      this.collapsedSizes[this.panes[index].id] = amount;
      sizes[index] = 0;
      this.neighbours(index).forEach((i) => {
        const give = Math.min(amount, this.limits(i).max - sizes[i]);
        sizes[i] += give;
        amount -= give;
      });
      sizes[this.neighbours(index)[0]] += amount;
      this.commitSizes(sizes);
      this.$emit("pane-collapse", { index });
    },
    expand(index) {
      if (!this.panes[index] || !this.isCollapsed(index)) {
        return;
      }
      const id = this.panes[index].id;
      const sizes = this.currentSizes.slice();
      const { min } = this.limits(index);
      let amount = Math.max(min, this.collapsedSizes[id] || 100 / this.panes.length);
      delete this.collapsedSizes[id];
      let taken = 0;
      this.neighbours(index).forEach((i) => {
        const take = Math.max(0, Math.min(sizes[i] - this.limits(i).min, amount - taken));
        sizes[i] -= take;
        taken += take;
      });
      sizes[index] = taken;
      this.commitSizes(sizes);
      this.$emit("pane-expand", { index });
    },
    // back to the panes' size props (or equal shares)
    resetSizes() {
      this.collapsedSizes = {};
      this.commitSizes(this.initialSizes());
    }
  }
};
function _sfc_render$p(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    id: $data.id,
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default"),
      $data.guide !== null ? (openBlock(), createElementBlock("span", {
        key: 0,
        "aria-hidden": "true",
        class: normalizeClass([`${$data.baseCss}-guide`, "absolute"]),
        style: normalizeStyle($options.guideStyle)
      }, null, 6)) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["id", "inert", "class", "style"]);
}
const BcSplitter = /* @__PURE__ */ _export_sfc(_sfc_main$p, [["render", _sfc_render$p]]);
BcSplitter.install = (Vue) => {
  Vue.component(BcSplitter.name, BcSplitter);
};
const _sfc_main$o = {
  name: "BcSplitterPane",
  mixins: [
    methods
  ],
  inheritAttrs: false,
  inject: {
    splitter: {
      from: "bcSplitter",
      default: null
    }
  },
  data() {
    return {
      id: `bc-splitter-pane-${this.uuid()}`,
      baseCss: this.componentBaseCss("splitter-pane"),
      // what the splitter keeps of this pane (a plain object, not the component)
      registration: null
    };
  },
  computed: {
    index() {
      return this.splitter ? this.splitter.paneIndex(this.id) : -1;
    },
    collapsed() {
      return Boolean(this.splitter && this.splitter.isCollapsed(this.index));
    },
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.collapsed ? `${baseCss}-collapsed` : null,
        "relative",
        "overflow-auto"
      ];
    },
    componentStyle() {
      return this.splitter ? this.splitter.paneStyle(this.index) : null;
    }
  },
  props: {
    collapsible: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    max: {
      type: Number
    },
    min: {
      type: Number
    },
    size: {
      type: Number
    }
  },
  mounted() {
    if (this.splitter) {
      this.registration = {
        id: this.id,
        element: () => this.$refs.pane,
        props: () => this.$props
      };
      this.splitter.registerPane(this.registration);
    }
  },
  beforeUnmount() {
    if (this.splitter && this.registration) {
      this.splitter.unregisterPane(this.registration);
    }
  }
};
const _hoisted_1$b = ["id", "inert"];
function _sfc_render$o(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock(Fragment, null, [
    $options.splitter && $options.index > 0 ? (openBlock(), createElementBlock("div", mergeProps({ key: 0 }, $options.splitter.gutterAttrs($options.index), {
      class: $options.splitter.gutterCssClasses($options.index),
      onPointerdown: _cache[0] || (_cache[0] = ($event) => $options.splitter.startResize($options.index, $event)),
      onKeydown: _cache[1] || (_cache[1] = ($event) => $options.splitter.onGutterKeyDown($options.index, $event)),
      onDblclick: _cache[2] || (_cache[2] = ($event) => $options.splitter.toggleCollapse($options.index))
    }), [
      createElementVNode("span", {
        class: normalizeClass([`${$options.splitter.baseCss}-gutter-grip`])
      }, null, 2)
    ], 16)) : createCommentVNode("", true),
    createElementVNode("div", mergeProps({
      ref: "pane",
      id: $data.id
    }, _ctx.$attrs, {
      inert: $options.collapsed || null,
      class: $options.componentCssClasses,
      style: $options.componentStyle
    }), [
      renderSlot(_ctx.$slots, "default")
    ], 16, _hoisted_1$b)
  ], 64);
}
const BcSplitterPane = /* @__PURE__ */ _export_sfc(_sfc_main$o, [["render", _sfc_render$o]]);
BcSplitterPane.install = (Vue) => {
  Vue.component(BcSplitterPane.name, BcSplitterPane);
};
const _sfc_main$n = {
  name: "BcStepperActions",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("stepper-actions")
    };
  },
  emits: [
    "next",
    "previous"
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        "mt-4"
      ];
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    loading: {
      type: Boolean,
      default: false
    },
    nextDisabled: {
      type: Boolean,
      default: false
    },
    nextIcon: {
      type: String
    },
    nextLabel: {
      type: String,
      default: "Next"
    },
    previousDisabled: {
      type: Boolean,
      default: false
    },
    previousIcon: {
      type: String
    },
    previousLabel: {
      type: String,
      default: "Previous"
    },
    size: {
      type: String,
      default: "sm"
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: "solid"
    }
  }
};
function _sfc_render$n(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_table_layout, { "equal-cells": "" }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout_row, null, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_cell, null, {
                default: withCtx(() => [
                  createVNode(_component_bc_btn, {
                    block: "",
                    color: $props.color,
                    size: $props.size,
                    variant: $props.variant,
                    uppercase: $props.uppercase,
                    "icon-provider": $props.iconProvider,
                    "icon-left": $props.previousIcon,
                    disabled: $props.previousDisabled,
                    onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("previous"))
                  }, {
                    default: withCtx(() => [
                      createTextVNode(toDisplayString($props.previousLabel), 1)
                    ]),
                    _: 1
                  }, 8, ["color", "size", "variant", "uppercase", "icon-provider", "icon-left", "disabled"])
                ]),
                _: 1
              }),
              createVNode(_component_bc_table_layout_cell),
              createVNode(_component_bc_table_layout_cell, null, {
                default: withCtx(() => [
                  createVNode(_component_bc_btn, {
                    block: "",
                    color: $props.color,
                    size: $props.size,
                    variant: $props.variant,
                    uppercase: $props.uppercase,
                    "icon-provider": $props.iconProvider,
                    "icon-right": $props.nextIcon,
                    loading: $props.loading,
                    disabled: $props.nextDisabled,
                    onClick: _cache[1] || (_cache[1] = ($event) => _ctx.$emit("next"))
                  }, {
                    default: withCtx(() => [
                      createTextVNode(toDisplayString($props.nextLabel), 1)
                    ]),
                    _: 1
                  }, 8, ["color", "size", "variant", "uppercase", "icon-provider", "icon-right", "loading", "disabled"])
                ]),
                _: 1
              })
            ]),
            _: 1
          })
        ]),
        _: 1
      })
    ]),
    _: 1
  }, 8, ["class"]);
}
const BcStepperActions = /* @__PURE__ */ _export_sfc(_sfc_main$n, [["render", _sfc_render$n]]);
const DEFAULT_LABELS$4 = {
  complete: "completed",
  error: "error"
};
const STEP_COMPONENT = "BcStepperStep";
const hyphenate = (str) => str.replace(/\B([A-Z])/g, "-$1").toLowerCase();
const _sfc_main$m = {
  name: "BcStepper",
  components: {
    BcStepperActions
  },
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("stepper"),
      // step on which "next" was last clicked: shows the error state while that step isn't valid
      attemptedStep: null,
      // step whose before-leave function refused to leave
      refusedStep: null,
      // a before-leave Promise is running
      pending: false,
      // steps shown so far: with keep-alive their content stays rendered (hidden) after leaving them
      visitedSteps: [this.step]
    };
  },
  emits: [
    "complete",
    "update:step"
  ],
  watch: {
    step(step) {
      this.attemptedStep = null;
      this.refusedStep = null;
      if (!this.visitedSteps.includes(step)) {
        this.visitedSteps.push(step);
      }
    }
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$4,
        ...this.labels
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeFontSize(this.size),
        this.disabled && !this.inert ? "disabled" : null
      ];
    },
    headerCssClasses() {
      return [
        `${this.baseCss}-header`,
        "flex",
        this.vertical ? ["flex-column", "align-items-stretch"] : ["align-items-center", "gap-2"],
        "p-0",
        "m-0"
      ];
    },
    headerStepCssClasses() {
      return [
        `${this.baseCss}-header-step`,
        "flex",
        this.vertical ? "flex-column" : null,
        "min-w-0"
      ];
    },
    verticalBodyCssClasses() {
      return [
        `${this.baseCss}-vertical-body`,
        "flex"
      ];
    },
    verticalBodyContentCssClasses() {
      return [
        `${this.baseCss}-vertical-body-content`,
        "flex-1",
        "min-w-0"
      ];
    },
    labelsCssClasses() {
      return [
        `${this.baseCss}-header-labels`,
        "flex",
        "flex-column",
        "min-w-0",
        "text-left"
      ];
    },
    labelCssClasses() {
      return [
        `${this.baseCss}-header-label`,
        this.makeFontWeight(this.fontWeight),
        this.labelsUppercase ? "uppercase" : null,
        "truncate"
      ];
    },
    hintCssClasses() {
      return [
        `${this.baseCss}-header-hint`,
        "text-xs",
        "opacity-70",
        this.labelsUppercase ? "uppercase" : null,
        "truncate"
      ];
    },
    contentCssClasses() {
      return [
        `${this.baseCss}-content`,
        this.vertical ? "mt-2" : "mt-4"
      ];
    }
  },
  props: {
    actions: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: "primary"
    },
    completeColor: {
      type: String,
      default: "success"
    },
    completeIcon: {
      type: String,
      default: "check"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    editable: {
      type: Boolean,
      default: false
    },
    errorIcon: {
      type: String,
      default: "alert"
    },
    finishIcon: {
      type: String,
      default: "check"
    },
    finishLabel: {
      type: String,
      default: "Finish"
    },
    fontWeight: {
      type: String,
      default: "semibold"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    inert: {
      type: Boolean,
      default: false
    },
    keepAlive: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    nextIcon: {
      type: String,
      default: "chevron-right"
    },
    nextLabel: {
      type: String,
      default: "Next"
    },
    nonLinear: {
      type: Boolean,
      default: false
    },
    previousIcon: {
      type: String,
      default: "chevron-left"
    },
    previousLabel: {
      type: String,
      default: "Previous"
    },
    size: {
      type: String,
      default: "sm"
    },
    step: {
      type: Number,
      default: 0
    },
    variant: {
      type: String,
      default: "solid"
    },
    vertical: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    // the <bc-stepper-step> vnodes of the default slot, in order; v-for/template wrappers (fragments) are flattened.
    // Called while rendering (not cached in a computed): $slots isn't reactive, but the stepper re-renders whenever its slot content changes
    getStepVNodes() {
      const collect = (vnodes) => vnodes.reduce((steps, vnode) => {
        if (vnode.type === Fragment && Array.isArray(vnode.children)) {
          return steps.concat(collect(vnode.children));
        }
        return vnode.type && vnode.type.name === STEP_COMPONENT ? steps.concat(vnode) : steps;
      }, []);
      return this.$slots.default ? collect(this.$slots.default()) : [];
    },
    // the props of every <bc-stepper-step>, as the step component itself sees them: camelCase keys,
    // defaults applied, Boolean attributes without a value (<bc-stepper-step complete>) as true, absent Booleans as their default or false
    getSteps() {
      return this.getStepVNodes().map((vnode) => {
        const definitions = vnode.type.props || {};
        const passed = Object.keys(vnode.props || {}).reduce((all, key) => {
          all[camelize(key)] = vnode.props[key];
          return all;
        }, {});
        return Object.keys(definitions).reduce((stepProps, key) => {
          const definition = definitions[key];
          const value = passed[key];
          if (definition.type === Boolean) {
            stepProps[key] = value === void 0 ? definition.default === true : value === true || value === "" || value === hyphenate(key);
          } else if (value !== void 0) {
            stepProps[key] = value;
          } else if (typeof definition.default === "function" && definition.type !== Function) {
            stepProps[key] = definition.default();
          } else {
            stepProps[key] = definition.default;
          }
          return stepProps;
        }, {});
      });
    },
    // the current step, and with keep-alive every step visited before (shown with v-show, so its content keeps its state)
    isStepRendered(index) {
      return index === this.step || this.keepAlive && this.visitedSteps.includes(index);
    },
    isLastStep() {
      return this.step >= this.getSteps().length - 1;
    },
    stepStatus(stepProps, index) {
      if (stepProps.error || index === this.refusedStep || index === this.attemptedStep && !stepProps.valid) {
        return "error";
      }
      if (index === this.step) {
        return "current";
      }
      return stepProps.complete || index < this.step ? "complete" : "upcoming";
    },
    // linear unless non-linear: only the steps before the current one and the next one can be selected, so no step
    // (and none of its valid/before-leave conditions) can be skipped by clicking the header or calling goTo()
    canSelectStep(stepProps, index) {
      if (this.disabled || stepProps.disabled) {
        return false;
      }
      return this.nonLinear || index <= this.step + 1;
    },
    // header steps are clickable only with editable
    canClickStep(stepProps, index) {
      return this.editable && index !== this.step && this.canSelectStep(stepProps, index);
    },
    // the current step's conditions for moving forward: its valid prop, then its before-leave function
    // (true/false or a Promise of it; anything but false allows). Resolves to true when the step may be left
    leaveCurrentStep(to) {
      if (this.pending) {
        return Promise.resolve(false);
      }
      const current = this.getSteps()[this.step];
      this.attemptedStep = this.step;
      this.refusedStep = null;
      if (!current) {
        return Promise.resolve(true);
      }
      if (!current.valid) {
        return Promise.resolve(false);
      }
      if (!current.beforeLeave) {
        return Promise.resolve(true);
      }
      const from = this.step;
      this.pending = true;
      return Promise.resolve(current.beforeLeave({ from, to })).then((allowed) => {
        this.pending = false;
        if (allowed === false) {
          this.refusedStep = from;
        }
        return allowed !== false;
      }, (error) => {
        this.pending = false;
        this.refusedStep = from;
        throw error;
      });
    },
    goTo(index) {
      const steps = this.getSteps();
      if (index === this.step || index < 0 || index >= steps.length || !this.canSelectStep(steps[index], index)) {
        return Promise.resolve(false);
      }
      const allowed = index > this.step ? this.leaveCurrentStep(index) : Promise.resolve(true);
      return allowed.then((ok) => {
        if (ok) {
          this.$emit("update:step", index);
        }
        return ok;
      });
    },
    // on the last step "next" emits complete instead of moving
    next() {
      if (!this.isLastStep()) {
        return this.goTo(this.step + 1);
      }
      return this.leaveCurrentStep(null).then((ok) => {
        if (ok) {
          this.$emit("complete");
        }
        return ok;
      });
    },
    previous() {
      return this.goTo(this.step - 1);
    },
    canGoPrevious() {
      const steps = this.getSteps();
      return this.step > 0 && Boolean(steps[this.step - 1]) && this.canSelectStep(steps[this.step - 1], this.step - 1);
    },
    // on the last step "next" completes the stepper
    canGoNext() {
      const steps = this.getSteps();
      if (this.disabled || !steps.length) {
        return false;
      }
      return this.isLastStep() || this.canSelectStep(steps[this.step + 1], this.step + 1);
    },
    indicatorIcon(stepProps, index) {
      const status = this.stepStatus(stepProps, index);
      if (status === "error") {
        return this.errorIcon;
      }
      if (status === "complete") {
        return this.completeIcon;
      }
      return stepProps.icon || null;
    },
    headerButtonCssClasses(stepProps, index) {
      return [
        `${this.baseCss}-header-button`,
        `${this.baseCss}-header-button-${this.stepStatus(stepProps, index)}`,
        "flex",
        "align-items-center",
        "gap-2",
        "min-w-0",
        "select-none",
        this.canClickStep(stepProps, index) ? "cursor-pointer" : "cursor-default",
        stepProps.disabled ? "disabled" : null
      ];
    },
    indicatorCssClasses(stepProps, index) {
      const status = this.stepStatus(stepProps, index);
      return [
        `${this.baseCss}-header-indicator`,
        "flex",
        "align-items-center",
        "justify-content-center",
        "flex-none",
        "border-round-full",
        "transition-all",
        "transition-duration-300",
        status === "error" ? "bg-danger-solid" : null,
        status === "current" ? this.makeUiColorVariant(this.color, "solid") : null,
        status === "complete" ? this.makeUiColorVariant(this.completeColor, "solid") : null
      ];
    },
    connectorCssClasses(index) {
      return [
        `${this.baseCss}-header-connector`,
        index < this.step ? this.makeUiColorVariant(this.color, "solid") : null,
        "flex-1",
        "transition-all",
        "transition-duration-300"
      ];
    },
    // vertical: the line from a step's indicator down to the next one (invisible after the last step)
    verticalConnectorCssClasses(index) {
      const last = index >= this.getSteps().length - 1;
      return [
        `${this.baseCss}-vertical-connector`,
        last ? `${this.baseCss}-vertical-connector-last` : null,
        !last && index < this.step ? this.makeUiColorVariant(this.color, "solid") : null,
        "flex-none",
        "transition-all",
        "transition-duration-300"
      ];
    }
  }
};
const _hoisted_1$a = ["textContent"];
const _hoisted_2$8 = ["textContent"];
const _hoisted_3$5 = ["textContent"];
function _sfc_render$m(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_stepper_actions = resolveComponent("bc-stepper-actions");
  return openBlock(), createBlock(_component_bc_container, {
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_container, {
        tag: "ol",
        class: normalizeClass($options.headerCssClasses)
      }, {
        default: withCtx(() => [
          (openBlock(true), createElementBlock(Fragment, null, renderList($options.getSteps(), (stepProps, index) => {
            return openBlock(), createElementBlock(Fragment, { key: index }, [
              createVNode(_component_bc_container, {
                tag: "li",
                class: normalizeClass($options.headerStepCssClasses)
              }, {
                default: withCtx(() => [
                  (openBlock(), createBlock(resolveDynamicComponent($props.editable ? "button" : "span"), {
                    type: $props.editable ? "button" : null,
                    class: normalizeClass($options.headerButtonCssClasses(stepProps, index)),
                    disabled: $props.editable ? !$options.canClickStep(stepProps, index) : null,
                    "aria-current": index === $props.step ? "step" : null,
                    title: stepProps.label,
                    onClick: ($event) => $props.editable ? $options.goTo(index) : null
                  }, {
                    default: withCtx(() => [
                      createElementVNode("span", {
                        class: normalizeClass($options.indicatorCssClasses(stepProps, index))
                      }, [
                        $options.indicatorIcon(stepProps, index) ? (openBlock(), createBlock(_component_bc_icon, {
                          key: 0,
                          name: $options.indicatorIcon(stepProps, index),
                          provider: $props.iconProvider
                        }, null, 8, ["name", "provider"])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                          createTextVNode(toDisplayString(index + 1), 1)
                        ], 64))
                      ], 2),
                      createElementVNode("span", {
                        class: normalizeClass($options.labelsCssClasses)
                      }, [
                        createElementVNode("span", {
                          class: normalizeClass($options.labelCssClasses),
                          textContent: toDisplayString(stepProps.label)
                        }, null, 10, _hoisted_1$a),
                        stepProps.hint ? (openBlock(), createElementBlock("span", {
                          key: 0,
                          class: normalizeClass($options.hintCssClasses),
                          textContent: toDisplayString(stepProps.hint)
                        }, null, 10, _hoisted_2$8)) : createCommentVNode("", true)
                      ], 2),
                      $options.currentLabels[$options.stepStatus(stepProps, index)] ? (openBlock(), createElementBlock("span", {
                        key: 0,
                        class: normalizeClass(["sr-only"]),
                        textContent: toDisplayString(`, ${$options.currentLabels[$options.stepStatus(stepProps, index)]}`)
                      }, null, 8, _hoisted_3$5)) : createCommentVNode("", true)
                    ]),
                    _: 2
                  }, 1032, ["type", "class", "disabled", "aria-current", "title", "onClick"])),
                  $props.vertical ? (openBlock(), createBlock(_component_bc_container, {
                    key: 0,
                    class: normalizeClass($options.verticalBodyCssClasses)
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_container, {
                        "aria-hidden": "true",
                        class: normalizeClass($options.verticalConnectorCssClasses(index))
                      }, null, 8, ["class"]),
                      createVNode(_component_bc_container, {
                        class: normalizeClass($options.verticalBodyContentCssClasses)
                      }, {
                        default: withCtx(() => [
                          $options.isStepRendered(index) ? withDirectives((openBlock(), createBlock(_component_bc_container, {
                            key: 0,
                            class: normalizeClass($options.contentCssClasses)
                          }, {
                            default: withCtx(() => [
                              (openBlock(), createBlock(resolveDynamicComponent($options.getStepVNodes()[index])))
                            ]),
                            _: 2
                          }, 1032, ["class"])), [
                            [vShow, index === $props.step]
                          ]) : createCommentVNode("", true),
                          $props.actions && index === $props.step ? (openBlock(), createBlock(_component_bc_stepper_actions, {
                            key: 1,
                            color: $props.color,
                            size: $props.size,
                            variant: $props.variant,
                            uppercase: $props.labelsUppercase,
                            "icon-provider": $props.iconProvider,
                            loading: $data.pending,
                            "previous-disabled": !$options.canGoPrevious(),
                            "next-disabled": !$options.canGoNext(),
                            "previous-icon": $props.previousIcon,
                            "previous-label": $props.previousLabel,
                            "next-icon": $options.isLastStep() ? $props.finishIcon : $props.nextIcon,
                            "next-label": $options.isLastStep() ? $props.finishLabel : $props.nextLabel,
                            onPrevious: $options.previous,
                            onNext: $options.next,
                            class: normalizeClass(["mb-2"])
                          }, null, 8, ["color", "size", "variant", "uppercase", "icon-provider", "loading", "previous-disabled", "next-disabled", "previous-icon", "previous-label", "next-icon", "next-label", "onPrevious", "onNext"])) : createCommentVNode("", true)
                        ]),
                        _: 2
                      }, 1032, ["class"])
                    ]),
                    _: 2
                  }, 1032, ["class"])) : createCommentVNode("", true)
                ]),
                _: 2
              }, 1032, ["class"]),
              !$props.vertical && index < $options.getSteps().length - 1 ? (openBlock(), createBlock(_component_bc_container, {
                key: 0,
                tag: "li",
                "aria-hidden": "true",
                class: normalizeClass($options.connectorCssClasses(index))
              }, null, 8, ["class"])) : createCommentVNode("", true)
            ], 64);
          }), 128))
        ]),
        _: 1
      }, 8, ["class"]),
      !$props.vertical ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
        createVNode(_component_bc_container, {
          class: normalizeClass($options.contentCssClasses)
        }, {
          default: withCtx(() => [
            (openBlock(true), createElementBlock(Fragment, null, renderList($options.getStepVNodes(), (stepVNode, index) => {
              return openBlock(), createElementBlock(Fragment, { key: index }, [
                $options.isStepRendered(index) ? withDirectives((openBlock(), createBlock(resolveDynamicComponent(stepVNode), { key: 0 }, null, 512)), [
                  [vShow, index === $props.step]
                ]) : createCommentVNode("", true)
              ], 64);
            }), 128))
          ]),
          _: 1
        }, 8, ["class"]),
        $props.actions ? (openBlock(), createBlock(_component_bc_stepper_actions, {
          key: 0,
          color: $props.color,
          size: $props.size,
          variant: $props.variant,
          uppercase: $props.labelsUppercase,
          "icon-provider": $props.iconProvider,
          loading: $data.pending,
          "previous-disabled": !$options.canGoPrevious(),
          "next-disabled": !$options.canGoNext(),
          "previous-icon": $props.previousIcon,
          "previous-label": $props.previousLabel,
          "next-icon": $options.isLastStep() ? $props.finishIcon : $props.nextIcon,
          "next-label": $options.isLastStep() ? $props.finishLabel : $props.nextLabel,
          onPrevious: $options.previous,
          onNext: $options.next
        }, null, 8, ["color", "size", "variant", "uppercase", "icon-provider", "loading", "previous-disabled", "next-disabled", "previous-icon", "previous-label", "next-icon", "next-label", "onPrevious", "onNext"])) : createCommentVNode("", true)
      ], 64)) : createCommentVNode("", true)
    ]),
    _: 1
  }, 8, ["inert", "class"]);
}
const BcStepper = /* @__PURE__ */ _export_sfc(_sfc_main$m, [["render", _sfc_render$m]]);
BcStepper.install = (Vue) => {
  Vue.component(BcStepper.name, BcStepper);
};
const _sfc_main$l = {
  name: "BcStepperStep",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("stepper-step")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss
      ];
    }
  },
  props: {
    beforeLeave: {
      type: Function
    },
    complete: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    label: {
      type: String,
      required: true
    },
    // false keeps the stepper on this step when "next" is clicked (and shows the step as an error)
    valid: {
      type: Boolean,
      default: true
    }
  }
};
function _sfc_render$l(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcStepperStep = /* @__PURE__ */ _export_sfc(_sfc_main$l, [["render", _sfc_render$l]]);
BcStepperStep.install = (Vue) => {
  Vue.component(BcStepperStep.name, BcStepperStep);
};
const _sfc_main$k = {
  name: "BcSvgIcon",
  data() {
    return {
      baseCss: this.componentBaseCss("svg-icon")
    };
  },
  mixins: [
    methods
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? "block" : ["inline-block", "align-middle"],
        "select-none"
      ];
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: "#000000"
    },
    name: {
      type: String,
      required: true
    },
    size: {
      type: String,
      default: "24px"
    }
  }
};
const _hoisted_1$9 = ["aria-hidden", "width", "height"];
const _hoisted_2$7 = ["xlink:href", "stroke", "fill"];
function _sfc_render$k(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("svg", {
    "aria-hidden": ["role", "aria-label", "aria-labelledby", "tabindex"].some((name) => _ctx.$attrs[name] != null) ? null : "true",
    class: normalizeClass($options.componentCssClasses),
    width: $props.size,
    height: $props.size
  }, [
    createElementVNode("use", {
      "xlink:href": `#${$props.name}`,
      stroke: $props.color,
      fill: $props.color
    }, null, 8, _hoisted_2$7)
  ], 10, _hoisted_1$9);
}
const BcSvgIcon = /* @__PURE__ */ _export_sfc(_sfc_main$k, [["render", _sfc_render$k]]);
BcSvgIcon.install = (Vue) => {
  Vue.component(BcSvgIcon.name, BcSvgIcon);
};
const _sfc_main$j = {
  name: "BcSwitcher",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("switcher")
    };
  },
  emits: [
    "update:checked"
  ],
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: true
    },
    checked: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    label: {
      type: String
    },
    labelFontWeight: {
      type: String,
      default: "normal"
    },
    labelFontSize: {
      type: String,
      default: "sm"
    },
    labelTruncate: {
      type: Boolean,
      default: false
    },
    labelUppercase: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        this.block ? "block" : ["inline-block", "align-middle"],
        "select-none",
        "cursor-pointer",
        "bc-container"
      ];
    },
    labelCssClasses() {
      return [
        this.labelTruncate ? "truncate" : null,
        this.labelUppercase ? "uppercase" : null,
        this.label ? null : ["opacity-50", "pointer-events-none"],
        `font-${this.labelFontWeight}`,
        `text-${this.labelFontSize}`,
        "pl-2",
        "align-middle",
        "inline-block",
        "bc-container"
      ];
    },
    switcherWrapperCssClasses() {
      return [
        `${this.baseCss}-switcher`,
        "align-middle",
        "inline-block",
        "border-round-full",
        "transition-all",
        "transition-duration-300",
        "bc-container"
      ];
    },
    switcherThumbCssClasses() {
      return [
        `${this.baseCss}-switcher-pointer`,
        "border-round-full",
        "transition-all",
        "transition-duration-300",
        "bc-container"
      ];
    }
  },
  methods: {
    onChange() {
      this.$emit("update:checked", !this.checked);
    }
  }
};
const _hoisted_1$8 = ["inert"];
const _hoisted_2$6 = {
  class: /* @__PURE__ */ normalizeClass(["bc-container"])
};
const _hoisted_3$4 = ["checked", "disabled", "name"];
const _hoisted_4$3 = ["textContent"];
function _sfc_render$j(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("label", {
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses)
  }, [
    createElementVNode("div", _hoisted_2$6, [
      createElementVNode("input", {
        type: "checkbox",
        role: "switch",
        onChange: _cache[0] || (_cache[0] = (...args) => $options.onChange && $options.onChange(...args)),
        checked: $props.checked,
        disabled: $props.disabled,
        class: normalizeClass(["sr-only"]),
        name: $props.name
      }, null, 40, _hoisted_3$4),
      createElementVNode("div", {
        "aria-hidden": "true",
        class: normalizeClass($options.switcherWrapperCssClasses)
      }, [
        createElementVNode("div", {
          class: normalizeClass($options.switcherThumbCssClasses)
        }, null, 2)
      ], 2),
      createElementVNode("div", {
        class: normalizeClass($options.labelCssClasses),
        textContent: toDisplayString($props.label || " ")
      }, null, 10, _hoisted_4$3)
    ])
  ], 10, _hoisted_1$8);
}
const BcSwitcher = /* @__PURE__ */ _export_sfc(_sfc_main$j, [["render", _sfc_render$j]]);
BcSwitcher.install = (Vue) => {
  Vue.component(BcSwitcher.name, BcSwitcher);
};
const DEFAULT_LABELS$3 = {
  close: "Close",
  minimize: "Minimize",
  maximize: "Maximize",
  restore: "Restore"
};
const MOBILE_PLATFORMS = ["ios", "android"];
const LOW_BATTERY = 20;
const _sfc_main$i = {
  name: "BcSystemBar",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("system-bar"),
      now: /* @__PURE__ */ new Date(),
      clockTimer: null
    };
  },
  emits: [
    "close",
    "minimize",
    "maximize"
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        `${this.baseCss}-${this.platform}`,
        `${this.baseCss}-theme-${this.theme}`,
        this.color ? this.makeUiColorVariant(this.color, this.variant) : `${this.baseCss}-plain`,
        this.buttonsInteractive ? `${this.baseCss}-interactive` : null,
        "select-none"
      ];
    },
    componentStyle() {
      const height = this.height;
      if (height === void 0 || height === null || height === "") {
        return null;
      }
      return {
        "--bc-system-bar-height": typeof height === "number" || /^\d+(\.\d+)?$/.test(height) ? `${height}px` : height
      };
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$3,
        ...this.labels
      };
    },
    isMobile() {
      return MOBILE_PLATFORMS.includes(this.platform);
    },
    // status bars show the time without AM/PM, also on 12-hour clocks
    timeText() {
      if (this.time) {
        return this.time;
      }
      try {
        return new Intl.DateTimeFormat(this.locale || void 0, { hour: "numeric", minute: "2-digit" }).formatToParts(this.now).filter((part) => part.type !== "dayPeriod").map((part) => part.value).join("").trim();
      } catch (error) {
        return `${this.now.getHours()}:${String(this.now.getMinutes()).padStart(2, "0")}`;
      }
    },
    // null hides the indicator
    signalBars() {
      if (this.signal === null || this.signal === void 0) {
        return null;
      }
      return Math.min(4, Math.max(0, Math.round(this.signal)));
    },
    batteryLevel() {
      if (this.battery === null || this.battery === void 0) {
        return null;
      }
      return Math.min(100, Math.max(0, Math.round(this.battery)));
    },
    batteryLow() {
      return !this.charging && this.batteryLevel !== null && this.batteryLevel <= LOW_BATTERY;
    },
    // mdi has battery icons in steps of 10
    androidBatteryIcon() {
      const step = Math.round(this.batteryLevel / 10) * 10;
      if (this.charging) {
        return step === 0 ? "battery-charging-outline" : `battery-charging-${step}`;
      }
      if (step === 0) {
        return "battery-outline";
      }
      return step === 100 ? "battery" : `battery-${step}`;
    },
    macButtons() {
      const labels = this.currentLabels;
      return [
        { event: "close", icon: "close", label: labels.close },
        { event: "minimize", icon: "minus", label: labels.minimize },
        { event: "maximize", icon: "arrow-expand", label: this.maximized ? labels.restore : labels.maximize }
      ];
    },
    windowsButtons() {
      const labels = this.currentLabels;
      return [
        { event: "minimize", icon: "window-minimize", label: labels.minimize },
        { event: "maximize", icon: this.maximized ? "window-restore" : "window-maximize", label: this.maximized ? labels.restore : labels.maximize },
        { event: "close", icon: "close", label: labels.close }
      ];
    }
  },
  props: {
    battery: {
      type: Number,
      default: 100
    },
    buttons: {
      type: Boolean,
      default: true
    },
    buttonsInteractive: {
      type: Boolean,
      default: false
    },
    charging: {
      type: Boolean,
      default: false
    },
    color: {
      type: String
    },
    height: {
      type: [
        Number,
        String
      ]
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    locale: {
      type: String
    },
    maximized: {
      type: Boolean,
      default: false
    },
    platform: {
      type: String,
      default: "macos"
    },
    signal: {
      type: Number,
      default: 4
    },
    theme: {
      type: String,
      default: "auto"
    },
    time: {
      type: String
    },
    title: {
      type: String
    },
    variant: {
      type: String,
      default: "solid"
    },
    wifi: {
      type: Boolean,
      default: true
    }
  },
  mounted() {
    this.scheduleClock();
  },
  beforeUnmount() {
    clearTimeout(this.clockTimer);
  },
  methods: {
    // the clock moves on at every full minute
    scheduleClock() {
      clearTimeout(this.clockTimer);
      const now = /* @__PURE__ */ new Date();
      this.now = now;
      const wait = 6e4 - (now.getSeconds() * 1e3 + now.getMilliseconds());
      this.clockTimer = setTimeout(this.scheduleClock, wait + 50);
    },
    onButtonClick(name, $event) {
      if (this.buttonsInteractive) {
        this.$emit(name, $event);
      }
    }
  }
};
const _hoisted_1$7 = ["aria-hidden"];
const _hoisted_2$5 = ["aria-hidden"];
function _sfc_render$i(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      createElementVNode("div", {
        class: normalizeClass([`${$data.baseCss}-start`])
      }, [
        $props.platform === "macos" && $props.buttons ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: normalizeClass([`${$data.baseCss}-lights`]),
          "aria-hidden": $props.buttonsInteractive ? null : "true"
        }, [
          (openBlock(true), createElementBlock(Fragment, null, renderList($options.macButtons, (button) => {
            return openBlock(), createBlock(resolveDynamicComponent($props.buttonsInteractive ? "button" : "span"), {
              key: button.event,
              type: $props.buttonsInteractive ? "button" : null,
              "aria-label": $props.buttonsInteractive ? button.label : null,
              title: $props.buttonsInteractive ? button.label : null,
              class: normalizeClass([`${$data.baseCss}-light`, `${$data.baseCss}-light-${button.event}`]),
              onClick: ($event) => $options.onButtonClick(button.event, $event)
            }, {
              default: withCtx(() => [
                $props.buttonsInteractive ? (openBlock(), createBlock(_component_bc_icon, {
                  key: 0,
                  name: button.icon,
                  provider: "mdi",
                  size: 1,
                  class: normalizeClass([`${$data.baseCss}-light-icon`])
                }, null, 8, ["name", "class"])) : createCommentVNode("", true)
              ]),
              _: 2
            }, 1032, ["type", "aria-label", "title", "class", "onClick"]);
          }), 128))
        ], 10, _hoisted_1$7)) : createCommentVNode("", true),
        $options.isMobile ? (openBlock(), createElementBlock("span", {
          key: 1,
          "aria-hidden": "true",
          class: normalizeClass([`${$data.baseCss}-time`])
        }, toDisplayString($options.timeText), 3)) : createCommentVNode("", true),
        renderSlot(_ctx.$slots, "left"),
        $props.platform === "windows" ? renderSlot(_ctx.$slots, "default", {}, () => [
          $props.title ? (openBlock(), createElementBlock("span", {
            key: 0,
            class: normalizeClass([`${$data.baseCss}-title`])
          }, toDisplayString($props.title), 3)) : createCommentVNode("", true)
        ], void 0, 2) : createCommentVNode("", true)
      ], 2),
      createElementVNode("div", {
        class: normalizeClass([`${$data.baseCss}-middle`])
      }, [
        $props.platform !== "windows" ? renderSlot(_ctx.$slots, "default", {}, () => [
          $props.title ? (openBlock(), createElementBlock("span", {
            key: 0,
            class: normalizeClass([`${$data.baseCss}-title`])
          }, toDisplayString($props.title), 3)) : createCommentVNode("", true)
        ], void 0, 0) : createCommentVNode("", true)
      ], 2),
      createElementVNode("div", {
        class: normalizeClass([`${$data.baseCss}-end`])
      }, [
        renderSlot(_ctx.$slots, "right"),
        $options.isMobile ? (openBlock(), createElementBlock("div", {
          key: 0,
          "aria-hidden": "true",
          class: normalizeClass([`${$data.baseCss}-indicators`])
        }, [
          $props.platform === "ios" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
            $options.signalBars !== null ? (openBlock(), createElementBlock("span", {
              key: 0,
              class: normalizeClass([`${$data.baseCss}-signal`])
            }, [
              (openBlock(), createElementBlock(Fragment, null, renderList(4, (bar) => {
                return createElementVNode("span", {
                  key: bar,
                  class: normalizeClass([`${$data.baseCss}-signal-bar`, bar <= $options.signalBars ? `${$data.baseCss}-signal-bar-on` : null])
                }, null, 2);
              }), 64))
            ], 2)) : createCommentVNode("", true),
            $props.wifi ? (openBlock(), createBlock(_component_bc_icon, {
              key: 1,
              name: "wifi",
              provider: "mdi",
              size: 1.15
            })) : createCommentVNode("", true),
            $options.batteryLevel !== null ? (openBlock(), createElementBlock("span", {
              key: 2,
              class: normalizeClass([`${$data.baseCss}-battery`, $options.batteryLow ? `${$data.baseCss}-battery-low` : null, $props.charging ? `${$data.baseCss}-battery-charging` : null])
            }, [
              createElementVNode("span", {
                class: normalizeClass([`${$data.baseCss}-battery-fill`]),
                style: normalizeStyle({ width: `${$options.batteryLevel}%` })
              }, null, 6),
              $props.charging ? (openBlock(), createBlock(_component_bc_icon, {
                key: 0,
                name: "lightning-bolt",
                provider: "mdi",
                size: 0.8,
                class: normalizeClass([`${$data.baseCss}-battery-bolt`])
              }, null, 8, ["class"])) : createCommentVNode("", true)
            ], 2)) : createCommentVNode("", true)
          ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
            $props.wifi ? (openBlock(), createBlock(_component_bc_icon, {
              key: 0,
              name: "wifi-strength-4",
              provider: "mdi",
              size: 1.1
            })) : createCommentVNode("", true),
            $options.signalBars !== null ? (openBlock(), createBlock(_component_bc_icon, {
              key: 1,
              name: $options.signalBars ? `network-strength-${$options.signalBars}` : "network-strength-outline",
              provider: "mdi",
              size: 1.1
            }, null, 8, ["name"])) : createCommentVNode("", true),
            $options.batteryLevel !== null ? (openBlock(), createBlock(_component_bc_icon, {
              key: 2,
              name: $options.androidBatteryIcon,
              provider: "mdi",
              size: 1.1,
              class: normalizeClass([$options.batteryLow ? `${$data.baseCss}-battery-low` : null])
            }, null, 8, ["name", "class"])) : createCommentVNode("", true)
          ], 64))
        ], 2)) : createCommentVNode("", true),
        $props.platform === "windows" && $props.buttons ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: normalizeClass([`${$data.baseCss}-window-buttons`]),
          "aria-hidden": $props.buttonsInteractive ? null : "true"
        }, [
          (openBlock(true), createElementBlock(Fragment, null, renderList($options.windowsButtons, (button) => {
            return openBlock(), createBlock(resolveDynamicComponent($props.buttonsInteractive ? "button" : "span"), {
              key: button.event,
              type: $props.buttonsInteractive ? "button" : null,
              "aria-label": $props.buttonsInteractive ? button.label : null,
              title: $props.buttonsInteractive ? button.label : null,
              class: normalizeClass([`${$data.baseCss}-window-button`, `${$data.baseCss}-window-button-${button.event}`]),
              onClick: ($event) => $options.onButtonClick(button.event, $event)
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_icon, {
                  name: button.icon,
                  provider: "mdi",
                  size: 1.15
                }, null, 8, ["name"])
              ]),
              _: 2
            }, 1032, ["type", "aria-label", "title", "class", "onClick"]);
          }), 128))
        ], 10, _hoisted_2$5)) : createCommentVNode("", true)
      ], 2)
    ]),
    _: 3
  }, 8, ["class", "style"]);
}
const BcSystemBar = /* @__PURE__ */ _export_sfc(_sfc_main$i, [["render", _sfc_render$i]]);
BcSystemBar.install = (Vue) => {
  Vue.component(BcSystemBar.name, BcSystemBar);
};
const _sfc_main$h = {
  name: "BcTableLayout",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("table-layout")
    };
  },
  computed: {
    style() {
      return {
        width: this.width,
        height: this.height
      };
    },
    componentCssClasses() {
      const xAlign = this.xAlign;
      const yAlign = this.yAlign;
      return [
        this.baseCss,
        "table-layout",
        xAlign ? `text-${xAlign}` : null,
        yAlign ? `align-${yAlign}` : null,
        this.width ? null : "w-full",
        this.equalCells ? "table-layout-fixed" : null,
        this.borderCollapse ? "table-layout-border-collapse" : "table-layout-border-separate"
      ];
    }
  },
  props: {
    borderCollapse: {
      type: Boolean,
      default: true
    },
    height: {
      type: String
    },
    equalCells: {
      type: Boolean,
      default: false
    },
    width: {
      type: String
    },
    yAlign: {
      // 'top', 'middle', 'bottom', 'baseline', 'auto'
      type: String
    },
    xAlign: {
      // 'left', 'center', 'right', 'auto', 'justify'
      type: String
    }
  }
};
function _sfc_render$h(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    display: "unset",
    role: "table",
    style: normalizeStyle($options.style),
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["style", "class"]);
}
const BcTableLayout = /* @__PURE__ */ _export_sfc(_sfc_main$h, [["render", _sfc_render$h]]);
BcTableLayout.install = (Vue) => {
  Vue.component(BcTableLayout.name, BcTableLayout);
};
const _sfc_main$g = {
  name: "BcTableLayoutCell",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("table-layout-cell")
    };
  },
  computed: {
    componentCssClasses() {
      const xAlign = this.xAlign;
      const yAlign = this.yAlign;
      return [
        this.baseCss,
        "table-layout-cell",
        xAlign ? `text-${xAlign}` : null,
        yAlign ? `vertical-align-${yAlign}` : null,
        this.fullWidth ? "w-full" : null
      ];
    },
    style() {
      return {
        width: this.width
      };
    }
  },
  props: {
    xAlign: {
      // 'left', 'center', 'right', 'auto', 'justify'
      type: String
    },
    yAlign: {
      // 'top', 'middle', 'bottom', 'baseline', 'auto'
      type: String
    },
    fullWidth: {
      type: Boolean
    },
    width: {
      type: String
    }
  }
};
function _sfc_render$g(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    display: "unset",
    role: "cell",
    style: normalizeStyle($options.style),
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["style", "class"]);
}
const BcTableLayoutCell = /* @__PURE__ */ _export_sfc(_sfc_main$g, [["render", _sfc_render$g]]);
BcTableLayoutCell.install = (Vue) => {
  Vue.component(BcTableLayoutCell.name, BcTableLayoutCell);
};
const _sfc_main$f = {
  name: "BcTableLayoutRow",
  mixins: [
    methods
  ],
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        "table-layout-row"
      ];
    }
  },
  data() {
    return {
      baseCss: this.componentBaseCss("table-layout-row")
    };
  }
};
function _sfc_render$f(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    display: "unset",
    role: "row",
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class"]);
}
const BcTableLayoutRow = /* @__PURE__ */ _export_sfc(_sfc_main$f, [["render", _sfc_render$f]]);
BcTableLayoutRow.install = (Vue) => {
  Vue.component(BcTableLayoutRow.name, BcTableLayoutRow);
};
const _sfc_main$e = {
  name: "BcTabs",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-tabs-${this.uuid()}`,
      baseCss: this.componentBaseCss("tabs"),
      tabsPanels: [],
      // the viewport is narrower than wrap-below: vertical tabs show horizontally
      narrow: false,
      narrowQuery: null
    };
  },
  emits: [
    "update:default-tab"
  ],
  watch: {
    wrapBelow() {
      this.watchViewport();
    },
    defaultTab() {
      this.getTabsPanels().forEach((tabPanel) => {
        const tabToSelect = parseInt(tabPanel.getAttribute("data-tabs-panel"), 10);
        tabPanel.classList[tabToSelect === this.defaultTab ? "remove" : "add"]("hidden");
      });
    }
  },
  computed: {
    isVertical() {
      return this.vertical && !this.narrow;
    },
    // the tab in the Tab order: the selected one, else the first enabled one
    focusableTab() {
      const panels = this.tabsPanels;
      if (panels[this.defaultTab] && !panels[this.defaultTab].disabled) {
        return this.defaultTab;
      }
      return Math.max(0, panels.findIndex((panel) => !panel.disabled));
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.isVertical ? [`${this.baseCss}-vertical`, `${this.baseCss}-vertical-${this.placement === "end" ? "end" : "start"}`] : null,
        this.disabled && !this.inert ? "disabled" : null,
        "cursor-default"
      ];
    },
    tabsButtonsCssClasses() {
      return [
        `${this.baseCss}-tabs-buttons`,
        this.makeFontSize(this.size),
        "select-none"
      ];
    },
    tabsButtonsStyle() {
      return this.isVertical ? { width: this.tabsWidth } : null;
    },
    // a bar under the tab, or on vertical tabs a line on the edge next to the panels
    selectedTabMarkerStyle() {
      const size = `${this.selectedTabMarkerHeight}px`;
      return this.isVertical ? { width: size } : { height: size };
    },
    tabButtonWrapperCssClasses() {
      return [
        "pt-1",
        this.compact ? ["flex", "flex-row-reverse", "align-items-center", "justify-content-center"] : [`${this.baseCss}-tabs-buttons-button-stacked`, "block"]
      ];
    },
    tabButtonLabelCssClasses() {
      return [
        `${this.baseCss}-tabs-buttons-button-label`,
        this.uppercase ? "uppercase" : null,
        this.makeFontWeight(this.fontWeight),
        "px-1",
        "truncate",
        "transition-all",
        "transition-duration-300"
      ];
    },
    selectedTabMarkerCssClasses() {
      return [
        `${this.baseCss}-tabs-buttons-button-selected-tab-marker`,
        this.makeUiColorVariant(this.color, "solid"),
        "m-auto",
        "mt-1",
        "transition-all",
        "transition-duration-300"
      ];
    },
    tabButtonIconCssClasses() {
      return [
        `${this.baseCss}-tabs-buttons-button-icon`,
        "transition-all",
        "transition-duration-300"
      ];
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    compact: {
      type: Boolean,
      default: false
    },
    defaultTab: {
      type: Number,
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: "sm"
    },
    fontWeight: {
      type: String,
      default: "semibold"
    },
    uppercase: {
      type: Boolean,
      default: true
    },
    iconsProvider: {
      type: String,
      default: "mdi"
    },
    placement: {
      type: String,
      default: "start"
    },
    selectedTabMarkerHeight: {
      type: Number,
      default: 3
    },
    tabPanelHeight: {
      type: String
    },
    tabsWidth: {
      type: String,
      default: "max-content"
    },
    vertical: {
      type: Boolean,
      default: false
    },
    wrapBelow: {
      type: Number,
      default: 0
    }
  },
  mounted() {
    this.init();
    this.watchViewport();
  },
  beforeUnmount() {
    this.unwatchViewport();
  },
  methods: {
    init() {
      this.tabsPanels = this.getTabsPanelVNodes().map((tabsPanel) => {
        const props = tabsPanel.props || {};
        return {
          label: props.label,
          icon: props.icon || null,
          // a valueless attribute (<bc-tabs-panel disabled>) arrives as ''
          disabled: props.disabled === "" || !!props.disabled || null
        };
      });
      this.getTabsPanels().forEach((panel, index) => {
        panel.setAttribute("data-tabs-panel", index.toString());
        panel.id = this.panelId(index);
        panel.setAttribute("aria-labelledby", this.tabId(index));
        panel.setAttribute("tabindex", "0");
        if (index === this.defaultTab) {
          panel.classList.remove("hidden");
        }
        panel.style.height = this.tabPanelHeight;
      });
    },
    // vertical tabs turn horizontal on viewports narrower than wrap-below
    watchViewport() {
      this.unwatchViewport();
      if (!this.wrapBelow || typeof window === "undefined" || !window.matchMedia) {
        this.narrow = false;
        return;
      }
      const query = window.matchMedia(`(max-width: ${this.wrapBelow - 0.02}px)`);
      this.narrowQuery = query;
      this.narrow = query.matches;
      query.addEventListener("change", this.onViewportChange);
    },
    unwatchViewport() {
      if (this.narrowQuery) {
        this.narrowQuery.removeEventListener("change", this.onViewportChange);
        this.narrowQuery = null;
      }
    },
    onViewportChange($event) {
      this.narrow = $event.matches;
    },
    // the <bc-tabs-panel> vnodes of the default slot, written out or from v-for/<template> (fragments)
    getTabsPanelVNodes() {
      const collect = (vnodes) => vnodes.reduce((panels, vnode) => {
        if (vnode.type === Fragment && Array.isArray(vnode.children)) {
          return panels.concat(collect(vnode.children));
        }
        return vnode.type && vnode.type.name === "BcTabsPanel" ? panels.concat(vnode) : panels;
      }, []);
      return this.$slots.default ? collect(this.$slots.default()) : [];
    },
    getTabsPanels() {
      return this.$el.querySelectorAll(".bc-tabs-panel");
    },
    tabId(index) {
      return `${this.id}-tab-${index}`;
    },
    panelId(index) {
      return `${this.id}-panel-${index}`;
    },
    // arrows (wrapping; Up/Down on vertical tabs, Left/Right otherwise), Home and End move to an enabled tab and select it, Enter and Space select the focused one
    onTabKeyDown($event, index) {
      const key = $event.key;
      if (key === "Enter" || key === " ") {
        $event.preventDefault();
        this.selectTab(index);
        return;
      }
      const count = this.tabsPanels.length;
      const steps = this.isVertical ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
      let target = null;
      if (key in steps) {
        target = this.nextEnabledTab(index, steps[key]);
      } else if (key === "Home") {
        target = this.nextEnabledTab(count - 1, 1);
      } else if (key === "End") {
        target = this.nextEnabledTab(0, -1);
      }
      if (target === null) {
        return;
      }
      $event.preventDefault();
      this.selectTab(target);
      const tab = this.$el.querySelector(`[data-tab-index="${target}"]`);
      if (tab) {
        tab.focus();
      }
    },
    // the next enabled tab from index in direction (wrapping), null when there is none
    nextEnabledTab(index, direction) {
      const count = this.tabsPanels.length;
      const candidates = Array.from({ length: count }, (item, step) => ((index + direction * (step + 1)) % count + count) % count);
      const found = candidates.find((candidate) => !this.tabsPanels[candidate].disabled);
      return found === void 0 ? null : found;
    },
    selectTab(index) {
      if (this.tabsPanels[index] && this.tabsPanels[index].disabled) {
        return;
      }
      if (index !== this.defaultTab) {
        this.$emit("update:default-tab", index);
      }
    },
    isTabSelected(index) {
      return this.defaultTab === index;
    },
    tabButtonCssClasses(tabPanel, index) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-tabs-buttons-button`,
        this.isTabSelected(index) ? [`${baseCss}-tabs-buttons-button-selected`, "cursor-default", this.makeUiColorVariant(this.color, "solid")] : ["cursor-pointer"],
        tabPanel.disabled ? "disabled" : null
      ];
    }
  }
};
function _sfc_render$e(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_reactive_style = resolveComponent("bc-reactive-style");
  return _ctx.$slots.default()[0] ? (openBlock(), createBlock(_component_bc_container, {
    key: 0,
    "data-tabs-id": $data.id,
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      $data.tabsPanels.length ? (openBlock(), createBlock(_component_bc_container, {
        key: 0,
        class: normalizeClass($options.tabsButtonsCssClasses),
        style: normalizeStyle($options.tabsButtonsStyle)
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout, {
            role: "tablist",
            "aria-orientation": $options.isVertical ? "vertical" : null,
            "equal-cells": "",
            "x-align": $options.isVertical ? null : "center"
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_row, { role: "none" }, {
                default: withCtx(() => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($data.tabsPanels, (tabPanel, index) => {
                    return openBlock(), createBlock(_component_bc_table_layout_cell, {
                      role: "tab",
                      id: $options.tabId(index),
                      "data-tab-index": index,
                      "aria-selected": $options.isTabSelected(index) ? "true" : "false",
                      "aria-controls": $options.panelId(index),
                      "aria-disabled": tabPanel.disabled ? "true" : null,
                      tabindex: index === $options.focusableTab ? 0 : -1,
                      class: normalizeClass($options.tabButtonCssClasses(tabPanel, index)),
                      title: tabPanel.label,
                      key: index,
                      onClick: ($event) => $options.selectTab(index),
                      onKeydown: ($event) => $options.onTabKeyDown($event, index)
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_bc_container, {
                          class: normalizeClass($options.tabButtonWrapperCssClasses)
                        }, {
                          default: withCtx(() => [
                            createVNode(_component_bc_container, {
                              class: normalizeClass($options.tabButtonLabelCssClasses),
                              textContent: toDisplayString(tabPanel.label)
                            }, null, 8, ["class", "textContent"]),
                            tabPanel.icon ? (openBlock(), createBlock(_component_bc_container, {
                              key: 0,
                              class: normalizeClass($options.tabButtonIconCssClasses)
                            }, {
                              default: withCtx(() => [
                                createVNode(_component_bc_icon, {
                                  name: tabPanel.icon,
                                  provider: $props.iconsProvider
                                }, null, 8, ["name", "provider"])
                              ]),
                              _: 2
                            }, 1032, ["class"])) : createCommentVNode("", true)
                          ]),
                          _: 2
                        }, 1032, ["class"]),
                        createVNode(_component_bc_container, {
                          "aria-hidden": "true",
                          style: normalizeStyle($options.selectedTabMarkerStyle),
                          class: normalizeClass($options.selectedTabMarkerCssClasses)
                        }, null, 8, ["style", "class"])
                      ]),
                      _: 2
                    }, 1032, ["id", "data-tab-index", "aria-selected", "aria-controls", "aria-disabled", "tabindex", "class", "title", "onClick", "onKeydown"]);
                  }), 128))
                ]),
                _: 1
              })
            ]),
            _: 1
          }, 8, ["aria-orientation", "x-align"])
        ]),
        _: 1
      }, 8, ["class", "style"])) : createCommentVNode("", true),
      createVNode(_component_bc_container, {
        class: normalizeClass([`${$data.baseCss}-tabs-panels`, "overflow-auto"])
      }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "default")
        ]),
        _: 3
      }, 8, ["class"]),
      createVNode(_component_bc_reactive_style, null, {
        default: withCtx(() => [
          createTextVNode(" ." + toDisplayString($data.baseCss) + '[data-tabs-id="' + toDisplayString($data.id) + '"] .bc-tabs-tabs-buttons-button-selected { color: var(--tabs-' + toDisplayString(_ctx.makeUiColorVariant($props.color, "solid")) + "-light); } .bc-app-theme-dark ." + toDisplayString($data.baseCss) + '[data-tabs-id="' + toDisplayString($data.id) + '"] .bc-tabs-tabs-buttons-button-selected { color: var(--tabs-' + toDisplayString(_ctx.makeUiColorVariant($props.color, "solid")) + "-dark); } ", 1)
        ]),
        _: 1
      })
    ]),
    _: 3
  }, 8, ["data-tabs-id", "inert", "class"])) : createCommentVNode("", true);
}
const BcTabs = /* @__PURE__ */ _export_sfc(_sfc_main$e, [["render", _sfc_render$e]]);
BcTabs.install = (Vue) => {
  Vue.component(BcTabs.name, BcTabs);
};
const _sfc_main$d = {
  name: "BcTabsPanel",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("tabs-panel")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        "hidden",
        "bc-container"
      ];
    }
  },
  props: {
    disabled: {
      type: Boolean
    },
    icon: {
      type: String
    },
    label: {
      type: String
    }
  }
};
function _sfc_render$d(_ctx, _cache, $props, $setup, $data, $options) {
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    role: "tabpanel"
  }, [
    renderSlot(_ctx.$slots, "default")
  ], 2);
}
const BcTabsPanel = /* @__PURE__ */ _export_sfc(_sfc_main$d, [["render", _sfc_render$d]]);
BcTabsPanel.install = (Vue) => {
  Vue.component(BcTabsPanel.name, BcTabsPanel);
};
const LINE_TYPES = ["command", "output", "comment", "success", "warning", "error"];
const _sfc_main$c = {
  name: "BcTerminal",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("terminal"),
      // typing animation: lines shown so far (the last one may still be typing) and its typed characters
      shownCount: 0,
      typedChars: 0,
      typingActive: false,
      timer: null,
      observer: null,
      // the animation waits until the terminal is in view and has lines (they may be loaded later)
      inView: false,
      played: false,
      copied: false,
      copiedTimer: null
    };
  },
  emits: [
    "copy",
    "typing-end"
  ],
  watch: {
    lines: {
      deep: true,
      handler() {
        if (!this.typing) {
          return;
        }
        if (this.played) {
          this.restart();
        } else {
          this.startWhenReady();
        }
      }
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        this.makeFontSize(this.size),
        "relative",
        "overflow-hidden"
      ];
    },
    titleBarCssClasses() {
      return [
        `${this.baseCss}-title-bar`,
        "flex",
        "align-items-center",
        "gap-2",
        "px-3",
        "py-2"
      ];
    },
    copyButtonCssClasses() {
      return [
        `${this.baseCss}-copy`,
        this.copied ? `${this.baseCss}-copy-copied` : null,
        this.makeBorderRadius("sm"),
        "absolute",
        "cursor-pointer",
        "flex",
        "align-items-center"
      ];
    },
    screenCssClasses() {
      return [
        `${this.baseCss}-screen`,
        this.height ? "overflow-auto" : null,
        "m-0",
        "p-3"
      ];
    },
    screenStyle() {
      return {
        height: this.height
      };
    },
    // strings are commands; objects can set type, text and prompt
    normalizedLines() {
      return this.lines.map((line) => {
        if (typeof line === "string") {
          return {
            type: "command",
            text: line,
            prompt: this.prompt
          };
        }
        const item = line || {};
        return {
          type: LINE_TYPES.includes(item.type) ? item.type : "output",
          text: item.text === void 0 || item.text === null ? "" : String(item.text),
          prompt: item.prompt === void 0 ? this.prompt : item.prompt
        };
      });
    },
    // what the copy button copies: the commands only, without prompts
    commandsText() {
      return this.normalizedLines.filter((line) => line.type === "command").map((line) => line.text).join("\n");
    },
    animated() {
      return this.typing && !this.prefersReducedMotion();
    }
  },
  props: {
    copiedIcon: {
      type: String,
      default: "check"
    },
    copiedLabel: {
      type: String,
      default: "Copied"
    },
    copyable: {
      type: Boolean,
      default: true
    },
    copyIcon: {
      type: String,
      default: "content-copy"
    },
    copyLabel: {
      type: String,
      default: "Copy commands"
    },
    elevation: {
      type: String,
      default: "md"
    },
    height: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    idlePrompt: {
      type: Boolean,
      default: false
    },
    lineDelay: {
      type: Number,
      default: 400
    },
    lines: {
      type: Array,
      default() {
        return [];
      }
    },
    prompt: {
      type: String,
      default: "$"
    },
    roundness: {
      type: String,
      default: "md"
    },
    size: {
      type: String,
      default: "sm"
    },
    title: {
      type: String
    },
    titleBar: {
      type: Boolean,
      default: true
    },
    typing: {
      type: Boolean,
      default: false
    },
    typingSpeed: {
      type: Number,
      default: 40
    }
  },
  mounted() {
    if (!this.animated) {
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      this.inView = true;
      this.startWhenReady();
      return;
    }
    this.typingActive = true;
    this.observer = new IntersectionObserver((entries) => {
      this.inView = entries.some((entry) => entry.isIntersecting);
      this.startWhenReady();
    }, {
      threshold: 0.25
    });
    this.observer.observe(this.$el);
  },
  unmounted() {
    this.stop();
    clearTimeout(this.copiedTimer);
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    prefersReducedMotion() {
      return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    },
    lineCssClasses(line) {
      return [
        `${this.baseCss}-line`,
        `${this.baseCss}-line-${line.type}`,
        "block"
      ];
    },
    promptCssClasses(index) {
      return [
        `${this.baseCss}-prompt`,
        this.isLineHidden(index) ? "invisible" : null,
        "select-none"
      ];
    },
    isLineHidden(index) {
      return this.typingActive && index >= this.shownCount;
    },
    isCursorLine(index) {
      return this.typingActive && index === this.shownCount - 1;
    },
    // the visible text of a line and the not yet typed rest, which keeps its place (no layout shift while typing)
    lineParts(line, index) {
      if (!this.typingActive) {
        return { visible: line.text, hidden: "" };
      }
      if (index >= this.shownCount) {
        return { visible: "", hidden: line.text };
      }
      if (index === this.shownCount - 1 && line.type === "command") {
        return { visible: line.text.slice(0, this.typedChars), hidden: line.text.slice(this.typedChars) };
      }
      return { visible: line.text, hidden: "" };
    },
    // plays the typing animation from the start (with typing off, it does nothing)
    startWhenReady() {
      if (this.played || !this.inView || !this.normalizedLines.length) {
        return;
      }
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
      this.restart();
    },
    restart() {
      this.stop();
      if (!this.animated) {
        return;
      }
      this.played = true;
      this.shownCount = 0;
      this.typedChars = 0;
      this.typingActive = true;
      this.nextLine();
    },
    stop() {
      clearTimeout(this.timer);
      this.timer = null;
      this.typingActive = false;
    },
    nextLine() {
      const lines = this.normalizedLines;
      if (this.shownCount >= lines.length) {
        this.typingActive = false;
        this.$emit("typing-end");
        return;
      }
      const line = lines[this.shownCount];
      this.timer = setTimeout(() => {
        this.shownCount++;
        this.typedChars = 0;
        this.scrollToLine(this.shownCount - 1);
        if (line.type === "command") {
          this.typeCharacter(line);
        } else {
          this.nextLine();
        }
      }, this.shownCount ? this.lineDelay : 0);
    },
    typeCharacter(line) {
      if (this.typedChars >= line.text.length) {
        this.nextLine();
        return;
      }
      this.timer = setTimeout(() => {
        this.typedChars++;
        this.typeCharacter(line);
      }, this.typingSpeed);
    },
    // with a height, keeps the current line in view (the not yet shown lines below it take their space already)
    scrollToLine(index) {
      const screen = this.$refs.screen;
      const line = this.$refs.lines && this.$refs.lines[index];
      if (!this.height || !screen || !line) {
        return;
      }
      const bottom = line.offsetTop + line.offsetHeight - screen.clientHeight + parseInt(getComputedStyle(screen).paddingBottom, 10);
      if (bottom > screen.scrollTop) {
        screen.scrollTop = bottom;
      }
    },
    // copies the commands (without prompts) to the clipboard; resolves to false when the browser refuses
    // (no clipboard API outside https, denied permission, unfocused document)
    copy() {
      const text = this.commandsText;
      if (typeof navigator === "undefined" || !navigator.clipboard) {
        return Promise.resolve(false);
      }
      return navigator.clipboard.writeText(text).then(() => {
        this.copied = true;
        this.$emit("copy", text);
        clearTimeout(this.copiedTimer);
        this.copiedTimer = setTimeout(() => {
          this.copied = false;
        }, 2e3);
        return true;
      }).catch(() => false);
    }
  }
};
const _hoisted_1$6 = ["textContent"];
const _hoisted_2$4 = ["title", "aria-label"];
const _hoisted_3$3 = ["aria-busy"];
const _hoisted_4$2 = {
  key: 2,
  class: "invisible",
  "aria-hidden": "true"
};
function _sfc_render$c(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_icon = resolveComponent("bc-icon");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    role: "group",
    "aria-label": $props.title || null
  }, {
    default: withCtx(() => [
      $props.titleBar ? (openBlock(), createBlock(_component_bc_container, {
        key: 0,
        class: normalizeClass($options.titleBarCssClasses)
      }, {
        default: withCtx(() => [
          createElementVNode("span", {
            class: normalizeClass([`${$data.baseCss}-title`, "flex-grow-1", "text-center", "truncate", "select-none"]),
            textContent: toDisplayString($props.title)
          }, null, 10, _hoisted_1$6)
        ]),
        _: 1
      }, 8, ["class"])) : createCommentVNode("", true),
      $props.copyable && $options.commandsText ? (openBlock(), createElementBlock("button", {
        key: 1,
        type: "button",
        class: normalizeClass($options.copyButtonCssClasses),
        title: $data.copied ? $props.copiedLabel : $props.copyLabel,
        "aria-label": $data.copied ? $props.copiedLabel : $props.copyLabel,
        onClick: _cache[0] || (_cache[0] = (...args) => $options.copy && $options.copy(...args))
      }, [
        createVNode(_component_bc_icon, {
          name: $data.copied ? $props.copiedIcon : $props.copyIcon,
          provider: $props.iconProvider
        }, null, 8, ["name", "provider"])
      ], 10, _hoisted_2$4)) : createCommentVNode("", true),
      createElementVNode("pre", {
        ref: "screen",
        class: normalizeClass($options.screenCssClasses),
        style: normalizeStyle($options.screenStyle),
        "aria-busy": $data.typingActive ? "true" : null
      }, [
        createElementVNode("code", null, [
          (openBlock(true), createElementBlock(Fragment, null, renderList($options.normalizedLines, (line, index) => {
            return openBlock(), createElementBlock("span", {
              key: index,
              ref_for: true,
              ref: "lines",
              class: normalizeClass($options.lineCssClasses(line))
            }, [
              line.type === "command" ? (openBlock(), createElementBlock("span", {
                key: 0,
                class: normalizeClass($options.promptCssClasses(index)),
                "aria-hidden": "true"
              }, toDisplayString(line.prompt) + " ", 3)) : createCommentVNode("", true),
              createElementVNode("span", null, toDisplayString($options.lineParts(line, index).visible), 1),
              $options.isCursorLine(index) ? (openBlock(), createElementBlock("span", {
                key: 1,
                class: normalizeClass(`${$data.baseCss}-cursor`),
                "aria-hidden": "true"
              }, null, 2)) : createCommentVNode("", true),
              $options.lineParts(line, index).hidden ? (openBlock(), createElementBlock("span", _hoisted_4$2, toDisplayString($options.lineParts(line, index).hidden), 1)) : createCommentVNode("", true)
            ], 2);
          }), 128)),
          $props.idlePrompt ? (openBlock(), createElementBlock("span", {
            key: 0,
            class: normalizeClass([`${$data.baseCss}-line`, "block", $data.typingActive ? "invisible" : null]),
            "aria-hidden": "true"
          }, [
            createElementVNode("span", {
              class: normalizeClass(`${$data.baseCss}-prompt`)
            }, toDisplayString($props.prompt) + " ", 3),
            createElementVNode("span", {
              class: normalizeClass(`${$data.baseCss}-cursor`)
            }, null, 2)
          ], 2)) : createCommentVNode("", true)
        ])
      ], 14, _hoisted_3$3)
    ]),
    _: 1
  }, 8, ["class", "aria-label"]);
}
const BcTerminal = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["render", _sfc_render$c]]);
BcTerminal.install = (Vue) => {
  Vue.component(BcTerminal.name, BcTerminal);
};
const TOKENS = {
  "#": (char) => /\d/.test(char),
  A: (char) => new RegExp("\\p{L}", "u").test(char),
  N: (char) => /[\p{L}\d]/u.test(char),
  "*": () => true
};
const parseMask = (pattern = "") => {
  const parts = [];
  const chars = Array.from(pattern);
  for (let index = 0; index < chars.length; index++) {
    const char = chars[index];
    if (char === "\\" && index < chars.length - 1) {
      index++;
      parts.push({ literal: chars[index] });
    } else if (TOKENS[char]) {
      parts.push({ test: TOKENS[char] });
    } else {
      parts.push({ literal: char });
    }
  }
  return parts;
};
const applyMask = (text, pattern) => {
  const chars = Array.from(text == null ? "" : String(text));
  let masked = "";
  let index = 0;
  let aligned = true;
  parseMask(pattern).every((part) => {
    if (index >= chars.length) {
      return false;
    }
    if (part.literal !== void 0) {
      masked += part.literal;
      if (chars[index] === part.literal && (aligned || !/[\p{L}\d]/u.test(part.literal))) {
        index++;
      } else {
        aligned = false;
      }
      return true;
    }
    while (index < chars.length && !part.test(chars[index])) {
      index++;
    }
    if (index >= chars.length) {
      return false;
    }
    masked += chars[index];
    index++;
    return true;
  });
  return masked;
};
const unmask = (masked, pattern) => {
  const parts = parseMask(pattern);
  return Array.from(masked == null ? "" : String(masked)).filter((char, index) => parts[index] && parts[index].test).join("");
};
const tokenCount = (pattern) => parseMask(pattern).filter((part) => part.test).length;
const isMaskComplete = (masked, pattern) => {
  const count = tokenCount(pattern);
  return count > 0 && unmask(masked, pattern).length === count;
};
const maskPlaceholder = (pattern, char) => {
  return parseMask(pattern).map((part) => part.test ? char : part.literal).join("");
};
const maskCaretPosition = (masked, pattern, rawCount, skipLiterals) => {
  const parts = parseMask(pattern);
  const length = Array.from(masked).length;
  let position = 0;
  let count = 0;
  for (let index = 0; index < length && count < rawCount; index++) {
    if (parts[index] && parts[index].test) {
      count++;
      position = index + 1;
    }
  }
  if (skipLiterals || rawCount === 0) {
    while (position < length && parts[position] && parts[position].literal !== void 0) {
      position++;
    }
  }
  return position;
};
const isNumericMask = (pattern) => {
  const parts = parseMask(pattern);
  return parts.some((part) => part.test) && parts.every((part) => part.literal !== void 0 || part.test === TOKENS["#"]);
};
const DEFAULT_LABELS$2 = {
  clear: "Clear"
};
const MASKABLE_TYPES = [
  "password",
  "search",
  "tel",
  "text",
  "url"
];
const _sfc_main$b = {
  name: "BcTextField",
  mixins: [
    methods
  ],
  data() {
    return {
      id: `bc-text-field-${this.uuid()}`,
      focus: false,
      touched: false,
      // with a mask: the formatted text shown in the input, and whether every token of the mask is filled
      maskedText: "",
      maskComplete: false,
      baseCss: this.componentBaseCss("text-field")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS$2,
        ...this.labels
      };
    },
    // the clear icon: hidden while the field is empty and not focused (it would only clutter the view), dimmed while empty
    clearCellCssClasses() {
      const empty = this.value == null || this.value === "";
      return [
        "p-1",
        "transition-all",
        "transition-duration-300",
        empty ? this.focus ? "disabled" : ["opacity-0", "pointer-events-none"] : null
      ];
    },
    hasMask() {
      return Boolean(this.mask) && !this.multiline && MASKABLE_TYPES.includes(this.type);
    },
    currentPlaceholder() {
      if (this.placeholder || !this.hasMask || !this.maskPlaceholder) {
        return this.placeholder;
      }
      return maskPlaceholder(this.getMaskPattern(""), this.maskPlaceholder);
    },
    // a numeric keyboard on touch devices for digit-only masks
    inputMode() {
      return this.hasMask && typeof this.mask === "string" && isNumericMask(this.mask) ? "numeric" : null;
    },
    is() {
      return this.multiline ? "textarea" : "input";
    },
    textareaStyle() {
      if (this.multiline) {
        return {
          resize: this.resize,
          minHeight: this.minHeight,
          fieldSizing: this.autoResize ? "content" : null
        };
      }
    },
    labelsCssClasses() {
      return ["px-1", "select-none", this.labelsUppercase ? "uppercase" : null, this.error ? this.errorCssClass : null];
    },
    wrapperCssClasses() {
      return [
        `border-${this.borderWidth}`,
        this.error ? this.errorCssClass : null,
        `${this.baseCss}-wrapper`,
        `border-round-${this.roundness}`
      ];
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        this.block ? "block" : ["align-middle", "inline-block"],
        this.focus ? `opacity-100` : "opacity-50",
        "transition-all",
        this.touched ? this.touchedCssClass : null,
        `text-${this.size}`,
        "transition-duration-300",
        "bc-container"
      ];
    }
  },
  watch: {
    value() {
      this.isValue();
      this.syncMask();
      if ((this.value == null || this.value === "") && document.activeElement !== this.$refs.input) {
        this.focus = false;
      }
    },
    mask() {
      this.syncMask();
    }
  },
  emits: [
    "update:value",
    "icon-left-click",
    "icon-right-click",
    "focusin",
    "focusout",
    "keyup",
    "keydown",
    "mask-complete"
  ],
  props: {
    autocomplete: {
      // 'on', 'off', custom value
      type: String,
      default: "on"
    },
    autofocus: {
      type: Boolean,
      default: false
    },
    autoResize: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: true
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    clearable: {
      type: Boolean,
      default: false
    },
    cols: {
      type: Number
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    errorCssClass: {
      type: String,
      default: "bc-text-field-error"
    },
    hint: {
      type: [
        String,
        Number
      ]
    },
    iconAlign: {
      type: String,
      default: "middle"
    },
    iconClear: {
      type: String,
      default: "close"
    },
    iconCursor: {
      type: String,
      default: "default"
    },
    iconLeft: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconReveal: {
      type: String,
      default: "eye"
    },
    iconRight: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: [
        String,
        Number
      ]
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    mask: {
      type: [
        String,
        Function
      ]
    },
    maskPlaceholder: {
      type: String
    },
    maxLength: {
      type: Number
    },
    minHeight: {
      type: String
    },
    minLength: {
      type: Number
    },
    multiline: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    pattern: {
      type: String
    },
    placeholder: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    resize: {
      type: String,
      default: "none",
      validator: (value) => {
        return [
          "both",
          "horizontal",
          "vertical",
          "none"
        ].includes(value);
      }
    },
    reveal: {
      type: Boolean
    },
    roundness: {
      type: String,
      default: "sm"
    },
    rows: {
      type: Number
    },
    size: {
      type: String,
      default: "sm"
    },
    spellcheck: {
      type: Boolean,
      default: false
    },
    touchedCssClass: {
      type: String,
      default: "bc-text-field-touched"
    },
    type: {
      type: String,
      default: "text",
      validator: (value) => {
        return [
          "date",
          "datetime-local",
          "email",
          "month",
          "number",
          "password",
          "search",
          "tel",
          "text",
          "time",
          "url",
          "week"
        ].includes(value);
      }
    },
    unmaskedValue: {
      type: Boolean,
      default: false
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    width: {
      type: String
    }
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.isValue();
      this.syncMask();
    },
    // a function mask gets the current text and returns the pattern (e.g. a card number's pattern by its first digits)
    getMaskPattern(text) {
      return typeof this.mask === "function" ? String(this.mask(text == null ? "" : String(text)) || "") : this.mask;
    },
    // the value from outside (masked or raw) formatted for the input
    syncMask() {
      if (!this.hasMask) {
        return;
      }
      const text = this.value == null ? "" : String(this.value);
      this.maskedText = applyMask(text, this.getMaskPattern(text));
      this.updateMaskComplete();
    },
    updateMaskComplete() {
      const complete = isMaskComplete(this.maskedText, this.getMaskPattern(this.maskedText));
      if (complete !== this.maskComplete) {
        this.maskComplete = complete;
        this.$emit("mask-complete", complete);
      }
    },
    isMaskComplete() {
      return this.hasMask && this.maskComplete;
    },
    onInput($event) {
      if (!this.hasMask) {
        this.$emit("update:value", $event.target.value);
        return;
      }
      const input = $event.target;
      const text = input.value;
      const caret = input.selectionStart == null ? text.length : input.selectionStart;
      let pattern = this.getMaskPattern(text);
      let rawBefore = unmask(applyMask(text.slice(0, caret), pattern), pattern).length;
      let masked = applyMask(text, pattern);
      if ($event.inputType === "deleteContentBackward" && masked === this.maskedText && rawBefore > 0) {
        const raw = unmask(masked, pattern);
        const shorter = raw.slice(0, rawBefore - 1) + raw.slice(rawBefore);
        pattern = this.getMaskPattern(shorter);
        masked = applyMask(shorter, pattern);
        rawBefore--;
      }
      const typed = Boolean($event.inputType) && $event.inputType.startsWith("insert");
      if (!typed) {
        masked = applyMask(unmask(masked, pattern), pattern);
      }
      input.value = masked;
      const position = maskCaretPosition(masked, pattern, rawBefore, typed);
      if (document.activeElement === input) {
        input.setSelectionRange(position, position);
      }
      this.maskedText = masked;
      this.updateMaskComplete();
      const value = this.unmaskedValue ? unmask(masked, pattern) : masked;
      if (value !== (this.value == null ? "" : String(this.value))) {
        this.$emit("update:value", value);
      }
    },
    clearInput() {
      this.$emit("update:value", null);
    },
    onFocusIn() {
      this.focus = true;
      if (!this.touched) {
        this.touched = true;
      }
      this.$emit("focusin", this.$el);
    },
    onFocusOut() {
      if (!this.isValue()) {
        this.focus = false;
      }
      this.$emit("focusout", this.$el);
    },
    isValue() {
      if (this.value) {
        return this.focus = true;
      }
    },
    toggleType(type) {
      this.$refs.input.setAttribute("type", type);
    }
  }
};
const _hoisted_1$5 = ["inert"];
const _hoisted_2$3 = {
  class: /* @__PURE__ */ normalizeClass(["block"])
};
const _hoisted_3$2 = ["tabindex", "title", "aria-label"];
function _sfc_render$b(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert || $props.readonly,
    style: normalizeStyle({ width: $props.width })
  }, [
    createElementVNode("label", _hoisted_2$3, [
      _ctx.$slots["top"] ? (openBlock(), createBlock(_component_bc_container, { key: 0 }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "top")
        ]),
        _: 3
      })) : createCommentVNode("", true),
      $props.label ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 1,
        id: `${$data.id}-label`,
        text: $props.label,
        class: normalizeClass([`${$data.baseCss}-label`, "mb-1", "text-left", $options.labelsCssClasses])
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true),
      createVNode(_component_bc_container, {
        class: normalizeClass($options.wrapperCssClasses)
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout, { role: "none" }, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_row, { role: "none" }, {
                default: withCtx(() => [
                  $props.iconLeft ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 0,
                    role: "none",
                    "y-align": $props.iconAlign,
                    "x-align": "center",
                    class: normalizeClass(["p-1"])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_icon, {
                        name: $props.iconLeft,
                        provider: $props.iconProvider,
                        class: normalizeClass([`cursor-${$props.iconCursor}`, `${$data.baseCss}-icon-left`]),
                        onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("icon-left-click", $event.target))
                      }, null, 8, ["name", "provider", "class"])
                    ]),
                    _: 1
                  }, 8, ["y-align"])) : createCommentVNode("", true),
                  _ctx.$slots.left ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 1,
                    role: "none",
                    "y-align": $props.iconAlign
                  }, {
                    default: withCtx(() => [
                      renderSlot(_ctx.$slots, "left")
                    ]),
                    _: 3
                  }, 8, ["y-align"])) : createCommentVNode("", true),
                  createVNode(_component_bc_table_layout_cell, {
                    role: "none",
                    class: normalizeClass(["w-full", "p-1"]),
                    "y-align": "middle"
                  }, {
                    default: withCtx(() => [
                      (openBlock(), createBlock(resolveDynamicComponent($options.is), {
                        onInput: $options.onInput,
                        onFocusin: $options.onFocusIn,
                        onFocusout: $options.onFocusOut,
                        onKeyup: _cache[1] || (_cache[1] = ($event) => _ctx.$emit("keyup", $event)),
                        onKeydown: _cache[2] || (_cache[2] = ($event) => _ctx.$emit("keydown", $event)),
                        ref: "input",
                        "aria-labelledby": $props.label ? `${$data.id}-label` : null,
                        "aria-describedby": $props.hint ? `${$data.id}-hint` : null,
                        "aria-invalid": $props.error ? "true" : null,
                        minlength: $props.minLength,
                        maxlength: $props.maxLength,
                        spellcheck: $props.spellcheck,
                        name: $props.name,
                        type: $props.type,
                        pattern: $props.pattern,
                        placeholder: $options.currentPlaceholder,
                        inputmode: $options.inputMode,
                        autocomplete: $props.autocomplete,
                        autofocus: $props.autofocus,
                        class: normalizeClass(["outline-none", `${$data.baseCss}-input`, "w-full", "background-none", $props.type === "number" ? "text-right" : null]),
                        rows: $props.rows,
                        cols: $props.cols,
                        value: $options.hasMask ? $data.maskedText : $props.value,
                        readonly: $props.readonly,
                        style: normalizeStyle($options.textareaStyle)
                      }, null, 40, ["onInput", "onFocusin", "onFocusout", "aria-labelledby", "aria-describedby", "aria-invalid", "minlength", "maxlength", "spellcheck", "name", "type", "pattern", "placeholder", "inputmode", "autocomplete", "autofocus", "class", "rows", "cols", "value", "readonly", "style"]))
                    ]),
                    _: 1
                  }),
                  _ctx.$slots.right ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 2,
                    role: "none",
                    "y-align": $props.iconAlign
                  }, {
                    default: withCtx(() => [
                      renderSlot(_ctx.$slots, "right")
                    ]),
                    _: 3
                  }, 8, ["y-align"])) : createCommentVNode("", true),
                  $props.type === "password" && $props.reveal && $data.focus ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 3,
                    role: "none",
                    "y-align": $props.iconAlign,
                    "x-align": "center",
                    class: normalizeClass(["p-1"])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_icon, {
                        name: $props.iconReveal,
                        provider: $props.iconProvider,
                        class: normalizeClass(["cursor-pointer"]),
                        onMousedown: _cache[3] || (_cache[3] = ($event) => $options.toggleType("text")),
                        onMouseup: _cache[4] || (_cache[4] = ($event) => $options.toggleType("password"))
                      }, null, 8, ["name", "provider"])
                    ]),
                    _: 1
                  }, 8, ["y-align"])) : createCommentVNode("", true),
                  $props.clearable ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 4,
                    role: "none",
                    "y-align": $props.iconAlign,
                    "x-align": "center",
                    class: normalizeClass($options.clearCellCssClasses)
                  }, {
                    default: withCtx(() => [
                      createElementVNode("button", {
                        type: "button",
                        tabindex: $props.value == null || $props.value === "" ? -1 : null,
                        title: $options.currentLabels.clear,
                        "aria-label": $options.currentLabels.clear,
                        class: normalizeClass([`${$data.baseCss}-clear`, "cursor-pointer"]),
                        onClick: _cache[5] || (_cache[5] = withModifiers((...args) => $options.clearInput && $options.clearInput(...args), ["prevent"]))
                      }, [
                        createVNode(_component_bc_icon, {
                          name: $props.iconClear,
                          provider: $props.iconProvider
                        }, null, 8, ["name", "provider"])
                      ], 10, _hoisted_3$2)
                    ]),
                    _: 1
                  }, 8, ["y-align", "class"])) : createCommentVNode("", true),
                  $props.iconRight ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 5,
                    role: "none",
                    "y-align": $props.iconAlign,
                    "x-align": "center",
                    class: normalizeClass(["p-1"])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_icon, {
                        name: $props.iconRight,
                        provider: $props.iconProvider,
                        class: normalizeClass([`cursor-${$props.iconCursor}`, `${$data.baseCss}-icon-right`]),
                        onClick: _cache[6] || (_cache[6] = ($event) => _ctx.$emit("icon-right-click", $event.target))
                      }, null, 8, ["name", "provider", "class"])
                    ]),
                    _: 1
                  }, 8, ["y-align"])) : createCommentVNode("", true)
                ]),
                _: 3
              })
            ]),
            _: 3
          })
        ]),
        _: 3
      }, 8, ["class"]),
      $props.hint ? (openBlock(), createBlock(_component_bc_text_field_label, {
        key: 2,
        id: `${$data.id}-hint`,
        text: $props.hint,
        class: normalizeClass([`${$data.baseCss}-hint`, "mt-1", "text-right", $options.labelsCssClasses])
      }, null, 8, ["id", "text", "class"])) : createCommentVNode("", true),
      _ctx.$slots["bottom"] ? (openBlock(), createBlock(_component_bc_container, { key: 3 }, {
        default: withCtx(() => [
          renderSlot(_ctx.$slots, "bottom")
        ]),
        _: 3
      })) : createCommentVNode("", true)
    ])
  ], 14, _hoisted_1$5);
}
const BcTextField = /* @__PURE__ */ _export_sfc(_sfc_main$b, [["render", _sfc_render$b]]);
BcTextField.install = (Vue) => {
  Vue.component(BcTextField.name, BcTextField);
};
const _sfc_main$a = {
  name: "BcTextFieldLabel",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("text-field-label")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.truncate ? "truncate" : null,
        "select-none"
      ];
    }
  },
  props: {
    text: {
      type: [
        String,
        Number
      ]
    },
    truncate: {
      type: Boolean,
      default: true
    }
  }
};
function _sfc_render$a(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    textContent: toDisplayString($props.text)
  }, null, 8, ["class", "textContent"]);
}
const BcTextFieldLabel = /* @__PURE__ */ _export_sfc(_sfc_main$a, [["render", _sfc_render$a]]);
BcTextFieldLabel.install = (Vue) => {
  Vue.component(BcTextFieldLabel.name, BcTextFieldLabel);
};
const defaultRoundness = "sm";
const _sfc_main$9 = {
  name: "BcTimeline",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("timeline")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.unselectable ? "select-none" : null
      ];
    },
    barStyle() {
      return {
        width: `${this.barWidth}px`
      };
    },
    barCssClasses() {
      return [
        `${this.baseCss}-bar`,
        "h-full",
        "m-auto",
        "absolute",
        "top-0",
        "left-50",
        "-translate-x-50",
        "pointer-events-none"
      ];
    }
  },
  props: {
    color: {
      type: String,
      default: "primary"
    },
    barWidth: {
      type: Number,
      default: 4
    },
    items: {
      type: Array,
      default() {
        return [];
      }
    },
    markerClickable: {
      type: Boolean,
      default: false
    },
    markerElevation: {
      type: String,
      default: "sm"
    },
    markerRoundness: {
      type: String,
      default: defaultRoundness
    },
    padding: {
      type: Array,
      default() {
        return ["p-1"];
      }
    },
    paddingVertical: {
      type: Array,
      default() {
        return [
          "pt-4",
          "pb-4"
        ];
      }
    },
    unselectable: {
      type: Boolean,
      default: true
    },
    variant: {
      type: String,
      default: "solid"
    }
  },
  methods: {
    dateCssClasses(item) {
      return [
        this.makeFontSize(item.label.dateSize || defaultRoundness),
        "truncate"
      ];
    },
    paddings(index) {
      const paddingVertical = this.paddingVertical;
      return [
        this.padding,
        index === 0 ? paddingVertical[0] : null,
        index === this.items.length - 1 ? paddingVertical[1] : null
      ];
    },
    markerCssClasses(item) {
      const cssClass2 = `${this.baseCss}-marker`;
      const icon = item.label.icon;
      return [
        cssClass2,
        this.padding,
        this.makeBorderRadius(this.markerRoundness),
        this.makeFontSize(item.label.iconSize || "sm"),
        this.markerClickable ? "cursor-pointer" : null,
        icon ? this.makeUiColorVariant(this.color, this.variant) : `${cssClass2}-no-icon`,
        icon ? this.makeElevation(this.markerElevation) : null,
        icon ? null : ["translate-y-25"],
        "relative"
      ];
    },
    markerStyle(item) {
      const icon = item.label.icon;
      return {
        width: !icon ? `${this.barWidth * 4}px` : null,
        aspectRatio: !icon ? "1/1" : null
      };
    },
    sidesCssClasses(item, index, side = "left") {
      const sideCssClass = `${this.baseCss}-side`;
      return [
        this.paddings(index),
        "align-content-center",
        `text-${side === "left" ? "right" : "left"}`,
        sideCssClass,
        `${sideCssClass}-${side}`
      ];
    },
    timeLineUiCssClasses(index) {
      return [
        this.paddings(index),
        "relative",
        "text-center",
        "select-none",
        "align-content-center"
      ];
    }
  }
};
function _sfc_render$9(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_grid_col = resolveComponent("bc-grid-col");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_grid = resolveComponent("bc-grid");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses)
  }, {
    default: withCtx(() => [
      (openBlock(true), createElementBlock(Fragment, null, renderList($props.items, (item, index) => {
        return openBlock(), createBlock(_component_bc_grid, { wrap: false }, {
          default: withCtx(() => [
            item.label ? (openBlock(), createBlock(_component_bc_grid_col, {
              key: 0,
              xs: 5,
              class: normalizeClass([$options.sidesCssClasses(item, index)])
            }, {
              default: withCtx(() => [
                item.label.date ? (openBlock(), createBlock(_component_bc_container, {
                  key: 0,
                  textContent: toDisplayString(item.label.date),
                  class: normalizeClass([$options.dateCssClasses(item)])
                }, null, 8, ["textContent", "class"])) : createCommentVNode("", true),
                item.label.tagline ? (openBlock(), createBlock(_component_bc_container, {
                  key: 1,
                  textContent: toDisplayString(item.label.tagline),
                  class: normalizeClass(["opacity-50", "truncate", `text-${item.label.taglineSize || "sm"}`])
                }, null, 8, ["textContent", "class"])) : createCommentVNode("", true)
              ]),
              _: 2
            }, 1032, ["class"])) : createCommentVNode("", true),
            createVNode(_component_bc_grid_col, {
              xl: 1,
              lg: 1,
              md: 1,
              sm: 1,
              xs: 2,
              class: normalizeClass($options.timeLineUiCssClasses(index))
            }, {
              default: withCtx(() => [
                createVNode(_component_bc_container, {
                  class: normalizeClass($options.barCssClasses),
                  style: normalizeStyle($options.barStyle)
                }, null, 8, ["class", "style"]),
                createVNode(_component_bc_container, {
                  onClick: ($event) => _ctx.$emit("marker-click", item),
                  display: "inline-block",
                  class: normalizeClass($options.markerCssClasses(item)),
                  style: normalizeStyle($options.markerStyle(item))
                }, {
                  default: withCtx(() => [
                    item.label.icon ? (openBlock(), createBlock(_component_bc_icon, {
                      key: 0,
                      name: item.label.icon
                    }, null, 8, ["name"])) : createCommentVNode("", true)
                  ]),
                  _: 2
                }, 1032, ["onClick", "class", "style"])
              ]),
              _: 2
            }, 1032, ["class"]),
            createVNode(_component_bc_grid_col, {
              xs: 5,
              class: normalizeClass($options.sidesCssClasses(item, index, "right")),
              textContent: toDisplayString(item.event.text)
            }, null, 8, ["class", "textContent"])
          ]),
          _: 2
        }, 1024);
      }), 256))
    ]),
    _: 1
  }, 8, ["class"]);
}
const BcTimeline = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["render", _sfc_render$9]]);
BcTimeline.install = (Vue) => {
  Vue.component(BcTimeline.name, BcTimeline);
};
const TIME = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
const pad = (value) => String(value).padStart(2, "0");
const toParts = (time) => {
  const [hours, minutes, seconds = 0] = time.split(":").map((part) => parseInt(part, 10));
  return { hours, minutes, seconds };
};
const fromParts = ({ hours, minutes, seconds = 0 }, withSeconds) => {
  return `${pad(hours)}:${pad(minutes)}${withSeconds ? `:${pad(seconds)}` : ""}`;
};
const localeTime = (locale) => {
  const format = new Intl.DateTimeFormat(locale || void 0, { hour: "numeric", minute: "2-digit" });
  const hour12 = ["h11", "h12"].includes(format.resolvedOptions().hourCycle);
  const periodFormat = new Intl.DateTimeFormat(locale || void 0, { hour: "numeric", minute: "2-digit", hour12: true });
  const parts = periodFormat.formatToParts(new Date(2026, 0, 1, 9, 30));
  const period = (date) => (periodFormat.formatToParts(date).find((part) => part.type === "dayPeriod") || {}).value;
  const periodIndex = parts.findIndex((part) => part.type === "dayPeriod");
  const hourIndex = parts.findIndex((part) => part.type === "hour");
  return {
    hour12,
    am: period(new Date(2026, 0, 1, 9, 30)) || "AM",
    pm: period(new Date(2026, 0, 1, 21, 30)) || "PM",
    periodFirst: periodIndex !== -1 && periodIndex < hourIndex,
    // a narrow no-break space in some locales: shown as a plain space
    periodSpace: periodIndex !== -1 && /\s/.test((parts[periodIndex + (periodIndex < hourIndex ? 1 : -1)] || {}).value || "")
  };
};
const formatTime = (time, { hour12, seconds, am, pm, periodFirst, periodSpace }) => {
  const parts = toParts(time);
  const rest = `${pad(parts.minutes)}${seconds ? `:${pad(parts.seconds)}` : ""}`;
  if (!hour12) {
    return `${pad(parts.hours)}:${rest}`;
  }
  const clock = `${parts.hours % 12 || 12}:${rest}`;
  const period = parts.hours < 12 ? am : pm;
  const space = periodSpace ? " " : "";
  return periodFirst ? `${period}${space}${clock}` : `${clock}${space}${period}`;
};
const parseTime = (text, { am, pm } = {}) => {
  let rest = String(text || "").trim().toLowerCase();
  let period = null;
  const markers = [
    [am, "am"],
    [pm, "pm"],
    ["a.m.", "am"],
    ["p.m.", "pm"],
    ["am", "am"],
    ["pm", "pm"],
    ["a", "am"],
    ["p", "pm"]
  ].filter(([marker2]) => marker2).map(([marker2, value]) => [marker2.toLowerCase(), value]).sort((a, b) => b[0].length - a[0].length);
  const marker = markers.find(([word]) => rest.startsWith(word) || rest.endsWith(word));
  if (marker) {
    period = marker[1];
    rest = (rest.startsWith(marker[0]) ? rest.slice(marker[0].length) : rest.slice(0, -marker[0].length)).trim();
  }
  const separated = /^(\d{1,2})(?:\s*[:.h]\s*(\d{1,2}))?(?:\s*[:.]\s*(\d{1,2}))?$/.exec(rest);
  const compact = /^\d{3,6}$/.test(rest) && /^(\d{1,2})(\d{2})(\d{2})?$/.exec(rest.length % 2 ? `0${rest}` : rest);
  const match = separated || compact;
  if (!match) {
    return null;
  }
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2] || "0", 10);
  const seconds = parseInt(match[3] || "0", 10);
  if (minutes > 59 || seconds > 59) {
    return null;
  }
  if (period) {
    if (hours < 1 || hours > 12) {
      return null;
    }
    hours = hours % 12 + (period === "pm" ? 12 : 0);
  } else if (hours > 23) {
    return null;
  }
  return fromParts({ hours, minutes, seconds }, true);
};
const PAGE_STEP = 5;
const DIAL_CENTER = 100;
const DIAL_OUTER = 78;
const DIAL_INNER = 52;
const _sfc_main$8 = {
  name: "BcTimePicker",
  mixins: [
    methods,
    pickerField
  ],
  data() {
    return {
      id: `bc-time-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss("time-picker"),
      // roving focus in each column: the option value the keyboard is on
      focusedOptions: {
        hours: null,
        minutes: null,
        seconds: null,
        period: null
      },
      // clock view: the dial shown ('hours', 'minutes' or 'seconds') and whether the hand is being dragged
      clockStep: "hours",
      dialDragging: false
    };
  },
  watch: {
    currentValue() {
      this.focusedOptions = { hours: null, minutes: null, seconds: null, period: null };
      if (this.isVisible) {
        this.$nextTick(() => this.scrollToSelected());
      }
    },
    isVisible(visible) {
      if (visible) {
        this.clockStep = "hours";
        if (this.view === "columns") {
          this.scrollWhenRendered();
        }
      }
    },
    seconds() {
      this.currentValue = this.normalizeValue(this.value);
      this.committedValue = this.currentValue;
      this.inputText = this.formattedValue;
    },
    isHour12() {
      this.inputText = this.formattedValue;
    }
  },
  computed: {
    // wide enough for the formatted time, AM/PM and the icons
    componentStyle() {
      const width = 7.5 + (this.seconds ? 2 : 0) + (this.isHour12 ? 2.5 : 0) + (this.clearable ? 1.75 : 0);
      return {
        width: this.block ? null : this.width || `${width}em`
      };
    },
    columnsCssClasses() {
      return [
        `${this.baseCss}-columns`,
        "flex",
        "flex-row",
        "justify-content-center"
      ];
    },
    columnCssClasses() {
      return [
        `${this.baseCss}-column`,
        "relative",
        "px-1"
      ];
    },
    clockCssClasses() {
      return [
        `${this.baseCss}-clock`,
        "p-1"
      ];
    },
    clockHeaderCssClasses() {
      return [
        `${this.baseCss}-clock-header`,
        "flex",
        "flex-row",
        "align-items-center",
        "justify-content-center",
        "mb-2"
      ];
    },
    // the dial's colors from color and variant, for both themes (svg takes fill/stroke, not the bg-* classes)
    clockStyle() {
      const color = this.color;
      const variant = this.variant;
      const line = ["solid", "soft"].includes(variant) ? "bg" : variant === "outline" ? "outline" : "text";
      return {
        "--bc-time-picker-fill-light": `var(--bg-${color}-${variant})`,
        "--bc-time-picker-fill-dark": `var(--bg-${color}-${variant}-dark)`,
        "--bc-time-picker-text-light": `var(--text-${color}-${variant})`,
        "--bc-time-picker-text-dark": `var(--text-${color}-${variant}-dark)`,
        "--bc-time-picker-line-light": `var(--${line}-${color}-${variant})`,
        "--bc-time-picker-line-dark": `var(--${line}-${color}-${variant}-dark)`
      };
    },
    periodColumn() {
      return this.columns.find((column) => column.key === "period") || null;
    },
    // the header of the clock view: hours, minutes (and seconds) of the value, or -- without one
    clockParts() {
      const selected = this.selectedParts;
      const parts = [{
        key: "hours",
        label: this.currentLabels.hours,
        text: !selected ? "--" : this.isHour12 ? String(selected.hours % 12 || 12) : pad(selected.hours)
      }, {
        key: "minutes",
        label: this.currentLabels.minutes,
        text: selected ? pad(selected.minutes) : "--"
      }];
      if (this.seconds) {
        parts.push({
          key: "seconds",
          label: this.currentLabels.seconds,
          text: selected ? pad(selected.seconds) : "--"
        });
      }
      return parts;
    },
    // the numbers on the dial: the hours (12 around, or 24 on two rings), or every 5 minutes/seconds
    dialItems() {
      const column = this.columns.find((item) => item.key === this.clockStep);
      if (this.clockStep === "hours") {
        return column.options.map((option, index) => {
          const inner = !this.isHour12 && (option.value === 0 || option.value > 12);
          return {
            ...option,
            ...this.dialPoint(this.isHour12 ? index : option.value % 12, 12, inner ? DIAL_INNER : DIAL_OUTER),
            inner
          };
        });
      }
      return Array.from({ length: 12 }, (item, index) => {
        const value = index * 5;
        const option = column.options.find((entry) => entry.value === value);
        return {
          value,
          label: pad(value),
          // a number between the steps (e.g. 05 with minute-step 15) can't be picked
          disabled: !option || option.disabled,
          selected: !!option && option.selected,
          ...this.dialPoint(index, 12, DIAL_OUTER),
          inner: false
        };
      });
    },
    // where the hand points: the selected hour, minute or second; labelled when a number sits there
    hand() {
      const selected = this.selectedParts;
      if (!selected) {
        return null;
      }
      const value = selected[this.clockStep];
      if (this.clockStep === "hours") {
        const inner = !this.isHour12 && (value === 0 || value > 12);
        return {
          ...this.dialPoint(value % 12, 12, inner ? DIAL_INNER : DIAL_OUTER),
          labelled: true
        };
      }
      return {
        ...this.dialPoint(value, 60, DIAL_OUTER),
        labelled: value % 5 === 0
      };
    },
    localeInfo() {
      return localeTime(this.locale);
    },
    // the hour12 prop, or the locale's clock
    isHour12() {
      return this.hour12 === null ? this.localeInfo.hour12 : this.hour12;
    },
    formatOptions() {
      return {
        ...this.localeInfo,
        hour12: this.isHour12,
        seconds: this.seconds
      };
    },
    currentPlaceholder() {
      if (this.placeholder !== void 0) {
        return this.placeholder;
      }
      const clock = this.seconds ? "hh:mm:ss" : "hh:mm";
      if (!this.isHour12) {
        return clock;
      }
      const { am, periodFirst, periodSpace } = this.localeInfo;
      const space = periodSpace ? " " : "";
      return periodFirst ? `${am}${space}${clock}` : `${clock}${space}${am}`;
    },
    currentLabels() {
      return {
        hours: "Hours",
        minutes: "Minutes",
        seconds: "Seconds",
        period: "AM/PM",
        ...this.labels
      };
    },
    // min and max as 'HH:mm:ss'
    fullMin() {
      return this.min && TIME.test(this.min) ? this.toFull(this.min) : "00:00:00";
    },
    fullMax() {
      return this.max && TIME.test(this.max) ? this.toFull(this.max) : "23:59:59";
    },
    selectedParts() {
      return this.currentValue ? toParts(this.currentValue) : null;
    },
    // what the columns build on: the value, else min (or midnight)
    baseParts() {
      return this.selectedParts || toParts(this.fullMin);
    },
    columns() {
      const base = this.baseParts;
      const selected = this.selectedParts;
      const outside = (from, to) => to < this.fullMin || from > this.fullMax;
      const time = (hours2, minutes, seconds) => fromParts({ hours: hours2, minutes, seconds }, true);
      const range = (step, count) => Array.from({ length: Math.ceil(count / step) }, (value, index) => index * step);
      const columns = [];
      const pm = base.hours >= 12;
      const hours = this.isHour12 ? [12, ...range(1, 12).slice(1)] : range(1, 24);
      columns.push({
        key: "hours",
        label: this.currentLabels.hours,
        options: hours.map((hour) => {
          const hours24 = this.isHour12 ? hour % 12 + (pm ? 12 : 0) : hour;
          return {
            value: hours24,
            label: this.isHour12 ? String(hour) : pad(hour),
            disabled: this.disabled || outside(time(hours24, 0, 0), time(hours24, 59, 59)),
            selected: !!selected && selected.hours === hours24
          };
        })
      });
      columns.push({
        key: "minutes",
        label: this.currentLabels.minutes,
        options: range(Math.max(1, this.minuteStep), 60).map((minute) => ({
          value: minute,
          label: pad(minute),
          disabled: this.disabled || outside(time(base.hours, minute, 0), time(base.hours, minute, 59)),
          selected: !!selected && selected.minutes === minute
        }))
      });
      if (this.seconds) {
        columns.push({
          key: "seconds",
          label: this.currentLabels.seconds,
          options: range(Math.max(1, this.secondStep), 60).map((second) => ({
            value: second,
            label: pad(second),
            disabled: this.disabled || outside(time(base.hours, base.minutes, second), time(base.hours, base.minutes, second)),
            selected: !!selected && selected.seconds === second
          }))
        });
      }
      if (this.isHour12) {
        columns.push({
          key: "period",
          label: this.currentLabels.period,
          options: ["am", "pm"].map((period) => ({
            value: period,
            label: this.localeInfo[period],
            disabled: this.disabled || (period === "am" ? outside("00:00:00", "11:59:59") : outside("12:00:00", "23:59:59")),
            selected: !!selected && (selected.hours >= 12 ? "pm" : "am") === period
          }))
        });
      }
      return columns;
    }
  },
  props: {
    hour12: {
      type: Boolean,
      default: null
    },
    icon: {
      type: String,
      default: "clock-outline"
    },
    labels: {
      type: Object,
      default() {
        return {
          hours: "Hours",
          minutes: "Minutes",
          seconds: "Seconds",
          period: "AM/PM"
        };
      }
    },
    max: {
      type: String
    },
    min: {
      type: String
    },
    minuteStep: {
      type: Number,
      default: 1
    },
    secondStep: {
      type: Number,
      default: 1
    },
    seconds: {
      type: Boolean,
      default: false
    },
    value: {
      type: String
    },
    view: {
      type: String,
      default: "clock",
      validator: (value) => {
        return [
          "columns",
          "clock"
        ].includes(value);
      }
    },
    width: {
      type: String
    }
  },
  created() {
    this.columnElements = {};
  },
  methods: {
    toFull(time) {
      return fromParts(toParts(time), true);
    },
    // 'HH:mm', or 'HH:mm:ss' with seconds; anything else is no value
    normalizeValue(value) {
      return typeof value === "string" && TIME.test(value) ? fromParts(toParts(value), this.seconds) : null;
    },
    emptyValue() {
      return null;
    },
    isTimeAllowed(full) {
      const parts = toParts(full);
      return full >= this.fullMin && full <= this.fullMax && parts.minutes % Math.max(1, this.minuteStep) === 0 && (!this.seconds || parts.seconds % Math.max(1, this.secondStep) === 0);
    },
    // typed text -> { valid, value }: empty is valid (no value); the time must be within min/max and on the steps
    parseText(text) {
      if (!String(text || "").trim()) {
        return {
          valid: true,
          value: null
        };
      }
      let full = parseTime(text, this.localeInfo);
      if (full && !this.seconds) {
        full = `${full.slice(0, 5)}:00`;
      }
      const valid = !!full && this.isTimeAllowed(full);
      return {
        valid,
        value: valid ? this.normalizeValue(full) : null
      };
    },
    formatValue(value) {
      return value ? formatTime(value, this.formatOptions) : "";
    },
    // a click (or the keyboard) in a column: changes that part of the time, kept within min/max; the panel stays
    // open, change is emitted when it closes
    pickOption(column, option) {
      if (option.disabled || !this.isInteractive) {
        return;
      }
      const parts = { ...this.baseParts };
      if (column.key === "period") {
        parts.hours = parts.hours % 12 + (option.value === "pm" ? 12 : 0);
      } else {
        parts[column.key] = option.value;
      }
      let full = fromParts(parts, true);
      if (full < this.fullMin) {
        full = this.fullMin;
      } else if (full > this.fullMax) {
        full = this.fullMax;
      }
      const value = this.normalizeValue(full);
      this.emitValue(value);
      this.inputText = this.formatValue(value);
      this.focusedOptions[column.key] = option.value;
    },
    // the option a column's Tab stop is on: the focused, else the selected, else the first enabled one
    focusedOptionValue(column) {
      const focused = this.focusedOptions[column.key];
      if (focused !== null && column.options.some((option2) => option2.value === focused)) {
        return focused;
      }
      const option = column.options.find((item) => item.selected) || column.options.find((item) => !item.disabled) || column.options[0];
      return option.value;
    },
    // arrows move (and pick) within a column, Left/Right go to the next column, Enter closes
    onColumnKeyDown(columnIndex, $event) {
      const column = this.columns[columnIndex];
      if ($event.key === "Enter") {
        $event.preventDefault();
        this.close();
        this.focus();
        return;
      }
      if (["ArrowLeft", "ArrowRight"].includes($event.key)) {
        $event.preventDefault();
        const next = this.columns[columnIndex + ($event.key === "ArrowLeft" ? -1 : 1)];
        if (next) {
          this.focusOption(next);
        }
        return;
      }
      const enabled = column.options.filter((option2) => !option2.disabled);
      const index = enabled.findIndex((option2) => option2.value === this.focusedOptionValue(column));
      const targets = {
        ArrowUp: index - 1,
        ArrowDown: index + 1,
        PageUp: index - PAGE_STEP,
        PageDown: index + PAGE_STEP,
        Home: 0,
        End: enabled.length - 1
      };
      if (targets[$event.key] === void 0 || !enabled.length) {
        return;
      }
      $event.preventDefault();
      const option = enabled[Math.min(Math.max(targets[$event.key], 0), enabled.length - 1)];
      this.pickOption(column, option);
      this.$nextTick(() => this.focusOption(this.columns.find((item) => item.key === column.key)));
    },
    focusOption(column) {
      const element = this.columnElements[column.key];
      const option = element && element.querySelector(`[data-value="${this.focusedOptionValue(column)}"]`);
      if (option) {
        option.focus({ preventScroll: true });
        this.scrollIntoColumn(element, option);
      }
    },
    focusPanelContent() {
      if (this.view === "clock") {
        const dial = this.$refs.dial;
        if (!dial) {
          return false;
        }
        dial.focus({ preventScroll: true });
        return document.activeElement === dial;
      }
      const column = this.columns[0];
      const element = this.columnElements[column.key];
      if (!element) {
        return false;
      }
      this.focusOption(column);
      return element.contains(document.activeElement);
    },
    setColumnElement(key, element) {
      if (element) {
        this.columnElements[key] = element;
      } else {
        delete this.columnElements[key];
      }
    },
    // centers the option in its column (scrollTop only: scrollIntoView would scroll the page too)
    scrollIntoColumn(element, option) {
      element.scrollTop = option.offsetTop - (element.clientHeight - option.offsetHeight) / 2;
    },
    scrollToSelected() {
      this.columns.forEach((column) => {
        const element = this.columnElements[column.key];
        const option = element && element.querySelector(`[data-value="${this.focusedOptionValue(column)}"]`);
        if (option) {
          this.scrollIntoColumn(element, option);
        }
      });
    },
    // the panel is rendered a few ticks after opening
    scrollWhenRendered(attempts = 10) {
      const element = this.columnElements.hours;
      if (element && element.isConnected) {
        this.scrollToSelected();
        return;
      }
      if (attempts > 0) {
        requestAnimationFrame(() => this.scrollWhenRendered(attempts - 1));
      }
    },
    // position number index of count around the dial (0 at the top, clockwise) at the given radius
    dialPoint(index, count, radius) {
      const angle = index / count * 2 * Math.PI;
      return {
        x: Math.round((DIAL_CENTER + radius * Math.sin(angle)) * 100) / 100,
        y: Math.round((DIAL_CENTER - radius * Math.cos(angle)) * 100) / 100
      };
    },
    setClockStep(step) {
      this.clockStep = step;
      this.$nextTick(() => this.$refs.dial && this.$refs.dial.focus({ preventScroll: true }));
    },
    // after the hours, the minutes; after the minutes, the seconds (if any)
    nextClockStep() {
      const steps = this.clockParts.map((part) => part.key);
      const next = steps[steps.indexOf(this.clockStep) + 1];
      if (next) {
        this.clockStep = next;
      }
      return !!next;
    },
    // a value on the current dial, if it is an enabled option; returns whether it is
    pickDialValue(value) {
      const column = this.columns.find((item) => item.key === this.clockStep);
      const option = column.options.find((item) => item.value === value);
      if (!option || option.disabled) {
        return false;
      }
      if (!option.selected) {
        this.pickOption(column, option);
      }
      return true;
    },
    // the pointer's angle (and for the hours of a 24-hour clock its distance: the inner ring) -> a value; returns whether it can be picked
    pickFromPointer($event) {
      const rect = this.$refs.dial.getBoundingClientRect();
      const x = ($event.clientX - rect.left) / rect.width * 2 * DIAL_CENTER - DIAL_CENTER;
      const y = ($event.clientY - rect.top) / rect.height * 2 * DIAL_CENTER - DIAL_CENTER;
      const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
      if (this.clockStep === "hours") {
        const index = Math.round(turn * 12) % 12;
        if (this.isHour12) {
          return this.pickDialValue(index + (this.baseParts.hours >= 12 ? 12 : 0));
        }
        const inner = Math.hypot(x, y) < (DIAL_OUTER + DIAL_INNER) / 2;
        return this.pickDialValue(inner ? index === 0 ? 0 : index + 12 : index === 0 ? 12 : index);
      }
      const step = Math.max(1, this.clockStep === "minutes" ? this.minuteStep : this.secondStep);
      return this.pickDialValue(Math.round(turn * 60 / step) * step % 60);
    },
    onDialPointerDown($event) {
      if (!this.isInteractive) {
        return;
      }
      $event.preventDefault();
      this.$refs.dial.focus({ preventScroll: true });
      this.$refs.dial.setPointerCapture($event.pointerId);
      this.dialDragging = true;
      this.pickFromPointer($event);
    },
    onDialPointerMove($event) {
      if (this.dialDragging) {
        this.pickFromPointer($event);
      }
    },
    // releasing the hand on an enabled hour moves on to the minutes (and from there to the seconds)
    onDialPointerUp($event) {
      if (!this.dialDragging) {
        return;
      }
      this.dialDragging = false;
      if (this.pickFromPointer($event)) {
        this.nextClockStep();
      }
    },
    // arrows: one hour, one minute-step or one second-step; PageUp/PageDown five; Enter: the next dial, or close
    onDialKeyDown($event) {
      if (!this.isInteractive) {
        return;
      }
      if ($event.key === "Enter") {
        $event.preventDefault();
        if (!this.nextClockStep()) {
          this.close();
          this.focus();
        }
        return;
      }
      const deltas = {
        ArrowUp: 1,
        ArrowRight: 1,
        ArrowDown: -1,
        ArrowLeft: -1,
        PageUp: PAGE_STEP,
        PageDown: -PAGE_STEP
      };
      const column = this.columns.find((item) => item.key === this.clockStep);
      const enabled = column.options.filter((option) => !option.disabled).sort((a, b) => a.value - b.value);
      if (!enabled.length || deltas[$event.key] === void 0 && !["Home", "End"].includes($event.key)) {
        return;
      }
      $event.preventDefault();
      const index = enabled.findIndex((option) => option.selected);
      let target;
      if ($event.key === "Home") {
        target = 0;
      } else if ($event.key === "End") {
        target = enabled.length - 1;
      } else {
        target = index === -1 ? 0 : (index + deltas[$event.key] + enabled.length * PAGE_STEP) % enabled.length;
      }
      this.pickOption(column, enabled[target]);
    },
    clockPartCssClasses(part) {
      const active = this.clockStep === part.key;
      return [
        `${this.baseCss}-clock-part`,
        active ? [`${this.baseCss}-option-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        this.makeBorderRadius("sm"),
        "cursor-pointer",
        "px-1"
      ];
    },
    clockPeriodCssClasses(option) {
      return [
        `${this.baseCss}-clock-period`,
        option.selected ? [`${this.baseCss}-option-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        option.disabled ? `${this.baseCss}-option-disabled` : "cursor-pointer",
        this.makeBorderRadius("sm"),
        "px-1"
      ];
    },
    dialItemCssClasses(item) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-clock-number`,
        item.inner ? `${baseCss}-clock-number-inner` : null,
        item.selected ? `${baseCss}-clock-number-selected` : null,
        item.disabled ? `${baseCss}-clock-number-disabled` : null
      ];
    },
    optionCssClasses(option) {
      const baseCss = this.baseCss;
      return [
        `${baseCss}-option`,
        option.selected ? [`${baseCss}-option-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        option.disabled ? `${baseCss}-option-disabled` : "cursor-pointer",
        this.makeBorderRadius("sm"),
        "text-center",
        "select-none",
        "transition-all",
        "transition-duration-100"
      ];
    }
  }
};
const _hoisted_1$4 = ["aria-label", "onKeydown"];
const _hoisted_2$2 = ["data-value", "tabindex", "aria-selected", "aria-disabled", "onClick", "onFocus"];
const _hoisted_3$1 = ["aria-label", "aria-pressed", "onClick"];
const _hoisted_4$1 = ["aria-pressed", "disabled", "onClick"];
const _hoisted_5$1 = ["aria-label", "aria-valuemax", "aria-valuenow", "aria-valuetext"];
const _hoisted_6$1 = ["x2", "y2"];
const _hoisted_7 = ["cx", "cy", "r"];
const _hoisted_8 = ["x", "y"];
function _sfc_render$8(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_text_field = resolveComponent("bc-text-field");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_popover = resolveComponent("bc-popover");
  return openBlock(), createBlock(_component_bc_container, {
    id: $data.id,
    class: normalizeClass(_ctx.componentCssClasses),
    style: normalizeStyle($options.componentStyle),
    onPointerdown: _ctx.onPointerDown,
    onFocusout: _ctx.onFocusOut
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_text_field, mergeProps({ ref: "field" }, _ctx.textFieldProps, {
        value: _ctx.inputText,
        label: _ctx.label,
        hint: _ctx.hint,
        placeholder: $options.currentPlaceholder,
        clearable: _ctx.clearable,
        error: _ctx.error,
        name: _ctx.name,
        "icon-right": $props.icon,
        "icon-provider": _ctx.iconProvider,
        disabled: _ctx.disabled,
        inert: _ctx.inert,
        readonly: _ctx.readonly,
        size: _ctx.size,
        roundness: _ctx.roundness,
        "labels-uppercase": _ctx.labelsUppercase,
        block: true,
        autocomplete: "off",
        "icon-cursor": "pointer",
        "onUpdate:value": _ctx.onInput,
        onKeydown: _ctx.onKeyDown
      }), null, 16, ["value", "label", "hint", "placeholder", "clearable", "error", "name", "icon-right", "icon-provider", "disabled", "inert", "readonly", "size", "roundness", "labels-uppercase", "onUpdate:value", "onKeydown"]),
      createVNode(_component_bc_popover, mergeProps({ ref: "popover" }, _ctx.currentPopoverProps, {
        visible: _ctx.isVisible,
        anchor: `#${$data.id} .bc-text-field-wrapper`,
        disabled: !_ctx.isInteractive,
        class: ["p-1", _ctx.makeFontSize(_ctx.size)],
        trigger: "manual",
        "onUpdate:visible": _ctx.setVisible,
        onFocusout: _ctx.onFocusOut
      }), {
        default: withCtx(() => [
          $props.view === "columns" ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: normalizeClass($options.columnsCssClasses)
          }, [
            (openBlock(true), createElementBlock(Fragment, null, renderList($options.columns, (column, columnIndex) => {
              return openBlock(), createElementBlock("div", {
                key: column.key,
                ref_for: true,
                ref: (element) => $options.setColumnElement(column.key, element),
                role: "listbox",
                "aria-label": column.label,
                class: normalizeClass($options.columnCssClasses),
                onKeydown: ($event) => $options.onColumnKeyDown(columnIndex, $event)
              }, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(column.options, (option) => {
                  return openBlock(), createElementBlock("div", {
                    key: option.value,
                    role: "option",
                    "data-value": option.value,
                    tabindex: option.value === $options.focusedOptionValue(column) ? 0 : -1,
                    "aria-selected": option.selected ? "true" : "false",
                    "aria-disabled": option.disabled ? "true" : null,
                    class: normalizeClass($options.optionCssClasses(option)),
                    onClick: ($event) => $options.pickOption(column, option),
                    onFocus: ($event) => $data.focusedOptions[column.key] = option.value
                  }, toDisplayString(option.label), 43, _hoisted_2$2);
                }), 128))
              ], 42, _hoisted_1$4);
            }), 128))
          ], 2)) : (openBlock(), createElementBlock("div", {
            key: 1,
            class: normalizeClass($options.clockCssClasses),
            style: normalizeStyle($options.clockStyle)
          }, [
            createElementVNode("div", {
              class: normalizeClass($options.clockHeaderCssClasses)
            }, [
              (openBlock(true), createElementBlock(Fragment, null, renderList($options.clockParts, (part, partIndex) => {
                return openBlock(), createElementBlock(Fragment, {
                  key: part.key
                }, [
                  partIndex ? (openBlock(), createElementBlock("span", {
                    key: 0,
                    class: normalizeClass([`${$data.baseCss}-clock-colon`, "opacity-50"])
                  }, ":", 2)) : createCommentVNode("", true),
                  createElementVNode("button", {
                    type: "button",
                    "aria-label": part.label,
                    "aria-pressed": $data.clockStep === part.key ? "true" : "false",
                    class: normalizeClass($options.clockPartCssClasses(part)),
                    onClick: ($event) => $options.setClockStep(part.key)
                  }, toDisplayString(part.text), 11, _hoisted_3$1)
                ], 64);
              }), 128)),
              $options.periodColumn ? (openBlock(), createElementBlock("div", {
                key: 0,
                class: normalizeClass([`${$data.baseCss}-clock-periods`, "flex", "flex-column", "ml-2"])
              }, [
                (openBlock(true), createElementBlock(Fragment, null, renderList($options.periodColumn.options, (option) => {
                  return openBlock(), createElementBlock("button", {
                    key: option.value,
                    type: "button",
                    "aria-pressed": option.selected ? "true" : "false",
                    disabled: option.disabled,
                    class: normalizeClass($options.clockPeriodCssClasses(option)),
                    onClick: ($event) => $options.pickOption($options.periodColumn, option)
                  }, toDisplayString(option.label), 11, _hoisted_4$1);
                }), 128))
              ], 2)) : createCommentVNode("", true)
            ], 2),
            (openBlock(), createElementBlock("svg", {
              ref: "dial",
              viewBox: "0 0 200 200",
              role: "slider",
              tabindex: "0",
              "aria-label": $options.currentLabels[$data.clockStep],
              "aria-valuemin": 0,
              "aria-valuemax": $data.clockStep === "hours" ? 23 : 59,
              "aria-valuenow": $options.selectedParts ? $options.selectedParts[$data.clockStep] : null,
              "aria-valuetext": _ctx.formattedValue || null,
              class: normalizeClass([`${$data.baseCss}-clock-dial`, "block", "mx-auto", "outline-none"]),
              onPointerdown: _cache[0] || (_cache[0] = (...args) => $options.onDialPointerDown && $options.onDialPointerDown(...args)),
              onPointermove: _cache[1] || (_cache[1] = (...args) => $options.onDialPointerMove && $options.onDialPointerMove(...args)),
              onPointerup: _cache[2] || (_cache[2] = (...args) => $options.onDialPointerUp && $options.onDialPointerUp(...args)),
              onPointercancel: _cache[3] || (_cache[3] = ($event) => $data.dialDragging = false),
              onKeydown: _cache[4] || (_cache[4] = (...args) => $options.onDialKeyDown && $options.onDialKeyDown(...args))
            }, [
              createElementVNode("circle", {
                cx: "100",
                cy: "100",
                r: "96",
                class: normalizeClass([`${$data.baseCss}-clock-face`])
              }, null, 2),
              $options.hand ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createElementVNode("line", {
                  x1: "100",
                  y1: "100",
                  x2: $options.hand.x,
                  y2: $options.hand.y,
                  class: normalizeClass([`${$data.baseCss}-clock-hand`])
                }, null, 10, _hoisted_6$1),
                createElementVNode("circle", {
                  cx: $options.hand.x,
                  cy: $options.hand.y,
                  r: $options.hand.labelled ? 15 : 5,
                  class: normalizeClass([`${$data.baseCss}-clock-knob`])
                }, null, 10, _hoisted_7)
              ], 64)) : createCommentVNode("", true),
              createElementVNode("circle", {
                cx: "100",
                cy: "100",
                r: "3",
                class: normalizeClass([`${$data.baseCss}-clock-center`])
              }, null, 2),
              (openBlock(true), createElementBlock(Fragment, null, renderList($options.dialItems, (item) => {
                return openBlock(), createElementBlock("text", {
                  key: `${$data.clockStep}-${item.value}`,
                  x: item.x,
                  y: item.y,
                  dy: "0.35em",
                  "text-anchor": "middle",
                  class: normalizeClass($options.dialItemCssClasses(item))
                }, toDisplayString(item.label), 11, _hoisted_8);
              }), 128))
            ], 42, _hoisted_5$1))
          ], 6)),
          _ctx.$slots.footer ? (openBlock(), createBlock(_component_bc_container, {
            key: 2,
            class: normalizeClass([`${$data.baseCss}-footer`, "pt-1", "px-1"])
          }, {
            default: withCtx(() => [
              renderSlot(_ctx.$slots, "footer", {
                select: _ctx.select,
                clear: _ctx.clear,
                close: _ctx.close
              })
            ]),
            _: 3
          }, 8, ["class"])) : createCommentVNode("", true)
        ]),
        _: 3
      }, 16, ["visible", "anchor", "disabled", "class", "onUpdate:visible", "onFocusout"])
    ]),
    _: 3
  }, 8, ["id", "class", "style", "onPointerdown", "onFocusout"]);
}
const BcTimePicker = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["render", _sfc_render$8]]);
BcTimePicker.install = (Vue) => {
  Vue.component(BcTimePicker.name, BcTimePicker);
};
const _sfc_main$7 = {
  name: "BcToolbar",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("toolbar")
    };
  },
  props: {
    color: {
      type: String,
      default: "secondary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "md"
    },
    height: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    padding: {
      type: Array,
      default() {
        return ["py-1", "px-2"];
      }
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "md"
    },
    variant: {
      type: String,
      default: "solid"
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        this.makeFontSize(this.size),
        this.disabled && !this.inert ? "disabled" : null,
        "select-none",
        "bc-container"
      ];
    },
    componentStyle() {
      return {
        height: this.height
      };
    }
  }
};
const _hoisted_1$3 = ["inert"];
function _sfc_render$7(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  return openBlock(), createElementBlock("div", {
    class: normalizeClass($options.componentCssClasses),
    inert: $props.inert
  }, [
    createVNode(_component_bc_table_layout, {
      "y-align": "middle",
      "x-align": "left",
      style: normalizeStyle($options.componentStyle)
    }, {
      default: withCtx(() => [
        createVNode(_component_bc_table_layout_row, null, {
          default: withCtx(() => [
            renderSlot(_ctx.$slots, "default")
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 8, ["style"])
  ], 10, _hoisted_1$3);
}
const BcToolbar = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["render", _sfc_render$7]]);
BcToolbar.install = (Vue) => {
  Vue.component(BcToolbar.name, BcToolbar);
};
const toolbarComputed = {
  computed: {
    parent() {
      return this.$parent.$parent.$parent.$parent.$parent;
    },
    parentProps() {
      return this.parent.$props;
    }
  }
};
const _sfc_main$6 = {
  name: "BcToolbarActions",
  mixins: [
    methods,
    toolbarComputed
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("toolbar-actions")
    };
  },
  props: {
    xAlign: {
      type: String,
      default: "right"
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.parentProps.padding
      ];
    }
  }
};
function _sfc_render$6(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  return openBlock(), createBlock(_component_bc_table_layout_cell, {
    class: normalizeClass($options.componentCssClasses),
    "x-align": $props.xAlign
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class", "x-align"]);
}
const BcToolbarActions = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["render", _sfc_render$6]]);
BcToolbarActions.install = (Vue) => {
  Vue.component(BcToolbarActions.name, BcToolbarActions);
};
const _sfc_main$5 = {
  name: "BcToolbarIcon",
  mixins: [
    methods,
    toolbarComputed
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("toolbar-icon")
    };
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.parentProps.padding
      ];
    },
    componentStyle() {
      return {
        width: this.width
      };
    }
  },
  props: {
    width: {
      type: String,
      default: "40px"
    },
    xAlign: {
      type: String,
      default: "center"
    }
  }
};
function _sfc_render$5(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  return openBlock(), createBlock(_component_bc_table_layout_cell, {
    class: normalizeClass($options.componentCssClasses),
    "x-align": $props.xAlign,
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class", "x-align", "style"]);
}
const BcToolbarIcon = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$5]]);
BcToolbarIcon.install = (Vue) => {
  Vue.component(BcToolbarIcon.name, BcToolbarIcon);
};
const _sfc_main$4 = {
  name: "BcToolbarTitle",
  mixins: [
    methods,
    toolbarComputed
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("toolbar-title")
    };
  },
  props: {
    fontWeight: {
      type: String,
      default: "semibold"
    },
    width: {
      type: String,
      default: "w-full"
    },
    xAlign: {
      type: String,
      default: "left"
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.width,
        this.parentProps.padding,
        this.makeFontWeight(this.fontWeight)
      ];
    }
  }
};
function _sfc_render$4(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  return openBlock(), createBlock(_component_bc_table_layout_cell, {
    class: normalizeClass($options.componentCssClasses),
    "x-align": $props.xAlign
  }, {
    default: withCtx(() => [
      renderSlot(_ctx.$slots, "default")
    ]),
    _: 3
  }, 8, ["class", "x-align"]);
}
const BcToolbarTitle = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$4]]);
BcToolbarTitle.install = (Vue) => {
  Vue.component(BcToolbarTitle.name, BcToolbarTitle);
};
const _sfc_main$3 = {
  name: "BcTooltip",
  mixins: [
    methods
  ],
  data() {
    return {
      hidden: true,
      // the element the tooltip points at (data.target of bc-tooltip:show)
      target: null,
      zIndexInternal: null,
      baseCss: this.componentBaseCss("tooltip"),
      colorInternal: null,
      sizeInternal: null,
      placementInternal: null,
      roundnessInternal: null,
      dismissibleInternal: false,
      widthInternal: void 0,
      content: null
    };
  },
  computed: {
    // the colored box (the popover places it; the callout side follows the popover's placement, flipped or not)
    componentCssClasses() {
      const baseCss = this.baseCss;
      return [
        baseCss,
        this.pointer ? `${baseCss}-pointer` : null,
        this.colorInternal,
        this.sizeInternal,
        this.roundnessInternal,
        this.makeElevation(this.elevation),
        "relative",
        "cursor-default"
      ];
    }
  },
  props: {
    dismissible: {
      type: Boolean,
      default: false
    },
    dismissIcon: {
      default: "close-circle"
    },
    color: {
      type: String,
      default: "secondary"
    },
    elevation: {
      type: String,
      default: "xl"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    placement: {
      type: String,
      default: "top",
      validator: (value) => {
        return [
          "top",
          "right",
          "bottom",
          "left"
        ].includes(value);
      }
    },
    pointer: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: "sm"
    },
    size: {
      type: String,
      default: "sm"
    },
    variant: {
      type: String,
      default: "solid"
    },
    width: {
      type: String
    },
    zIndex: {
      type: Number,
      default: 1300
    }
  },
  mounted() {
    this.bind();
  },
  beforeUnmount() {
    const emitter = this.$emitter;
    emitter.off("bc-tooltip:show", this.show);
    emitter.off("bc-tooltip:hide", this.dismiss);
    window.removeEventListener("scroll", this.dismiss);
  },
  methods: {
    bind() {
      const emitter = this.$emitter;
      emitter.on("bc-tooltip:show", this.show);
      emitter.on("bc-tooltip:hide", this.dismiss);
      window.addEventListener("scroll", this.dismiss);
    },
    /**
     * data: {
     *   target: HTMLElement,
     *   content: String (HTML),
     *   zIndex, color, variant, size, placement, roundness, width, dismissible: override the props
     * }
     */
    show(data) {
      this.target = data.target;
      this.zIndexInternal = data.zIndex || this.zIndex;
      this.colorInternal = this.makeUiColorVariant(data.color || this.color, data.variant || this.variant);
      this.sizeInternal = this.makeFontSize(data.size || this.size);
      this.placementInternal = data.placement || this.placement;
      this.roundnessInternal = this.makeBorderRadius(data.roundness || this.roundness);
      this.dismissibleInternal = data.dismissible || this.dismissible;
      this.widthInternal = data.width || this.width || void 0;
      this.content = data.content;
      this.hidden = false;
    },
    dismiss() {
      this.hidden = true;
    }
  }
};
function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_popover = resolveComponent("bc-popover");
  return openBlock(), createBlock(_component_bc_popover, {
    ref: "popover",
    trigger: "manual",
    visible: !$data.hidden,
    anchor: $data.target,
    placement: $data.placementInternal || $props.placement,
    offset: $props.pointer ? 12 : 4,
    width: $data.widthInternal,
    "z-index": $data.zIndexInternal || $props.zIndex,
    "border-width": 0,
    "close-on-click-outside": false,
    elevation: "none",
    class: normalizeClass([`${$data.baseCss}-panel`]),
    "onUpdate:visible": _cache[0] || (_cache[0] = ($event) => !$event && $options.dismiss())
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_container, {
        class: normalizeClass($options.componentCssClasses)
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout, {
            class: normalizeClass(["relative"]),
            "y-align": "top"
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_row, null, {
                default: withCtx(() => [
                  createVNode(_component_bc_table_layout_cell, {
                    class: normalizeClass(["p-1", $data.dismissibleInternal ? "pr-0" : null])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_container, { innerHTML: $data.content }, null, 8, ["innerHTML"])
                    ]),
                    _: 1
                  }, 8, ["class"]),
                  $data.dismissibleInternal ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 0,
                    class: normalizeClass(["p-1", "pl-0", `${$data.baseCss}-close-icon-cell`]),
                    "x-align": "center"
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_icon, {
                        name: $props.dismissIcon,
                        provider: $props.iconProvider,
                        class: normalizeClass(["cursor-pointer"]),
                        onClick: $options.dismiss
                      }, null, 8, ["name", "provider", "onClick"])
                    ]),
                    _: 1
                  }, 8, ["class"])) : createCommentVNode("", true)
                ]),
                _: 1
              })
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["class"])
    ]),
    _: 1
  }, 8, ["visible", "anchor", "placement", "offset", "width", "z-index", "class"]);
}
const BcTooltip = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$3]]);
BcTooltip.install = (Vue) => {
  Vue.component(BcTooltip.name, BcTooltip);
};
const DEFAULT_LABELS$1 = {
  loading: "Loading…",
  noResults: "No matches"
};
const TYPE_AHEAD_DELAY = 500;
const _sfc_main$2 = {
  name: "BcTreeview",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("treeview"),
      currentOpened: new Set(this.initialOpened()),
      currentSelected: new Set(this.selected),
      currentActive: this.active,
      focusKey: null,
      // children of lazy nodes, by key, and the nodes being loaded
      loaded: {},
      loading: {},
      typeAhead: "",
      typeAheadTimer: null
    };
  },
  emits: [
    "update:active",
    "update:opened",
    "update:selected",
    "item-click"
  ],
  watch: {
    opened(value) {
      if (value !== void 0) {
        this.currentOpened = new Set(value);
      }
    },
    selected(value) {
      this.currentSelected = new Set(value);
    },
    active(value) {
      this.currentActive = value;
    }
  },
  computed: {
    componentCssClasses() {
      return [
        this.baseCss,
        this.disabled && !this.inert ? "disabled" : null,
        this.makeFontSize(this.size),
        "select-none"
      ];
    },
    componentStyle() {
      return {
        "--bc-treeview-indent": this.indent
      };
    },
    currentLabels() {
      return {
        ...DEFAULT_LABELS$1,
        ...this.labels
      };
    },
    // a single root object (the old format) counts as a one-item list
    rootItems() {
      if (Array.isArray(this.items)) {
        return this.items;
      }
      return this.items ? [this.items] : [];
    },
    // the items as nodes: { key, label, icon, raw, level, parent, children (nodes or null), lazy, disabled, isFolder }
    tree() {
      const build = (items, level, parent, path) => items.map((raw, index) => {
        const item = raw && typeof raw === "object" ? raw : { label: String(raw) };
        const legacy = item.item && typeof item.item === "object" ? item.item : {};
        const keyPath = path ? `${path}.${index}` : String(index);
        const node = {
          key: item.value !== void 0 ? item.value : keyPath,
          label: item.label !== void 0 ? String(item.label) : legacy.name !== void 0 ? String(legacy.name) : "",
          icon: item.icon || legacy.icon || null,
          raw,
          level,
          parent,
          disabled: !!item.disabled || (parent ? parent.disabled : false),
          children: null,
          lazy: false
        };
        const ownChildren = Array.isArray(item.children) && item.children.length ? item.children : null;
        const lazyChildren = item.lazy ? this.loaded[node.key] : void 0;
        node.lazy = !!item.lazy && !ownChildren;
        const children = ownChildren || (Array.isArray(lazyChildren) ? lazyChildren : null);
        if (children) {
          node.children = build(children, level + 1, node, keyPath);
        }
        node.isFolder = !!node.children || node.lazy && lazyChildren === void 0;
        return node;
      });
      return build(this.rootItems, 0, null, "");
    },
    nodes() {
      const list = [];
      const walk = (nodes) => nodes.forEach((node) => {
        list.push(node);
        if (node.children) {
          walk(node.children);
        }
      });
      walk(this.tree);
      return list;
    },
    nodeMap() {
      const map = /* @__PURE__ */ new Map();
      this.nodes.forEach((node) => map.set(node.key, node));
      return map;
    },
    searchTerm() {
      return fold(this.search || "").text.trim();
    },
    searching() {
      return this.searchTerm !== "";
    },
    // while searching: the matches, their ancestors and everything inside matching folders
    searchVisible() {
      if (!this.searching) {
        return null;
      }
      const visible = /* @__PURE__ */ new Set();
      this.nodes.forEach((node) => {
        if (!fold(node.label).text.includes(this.searchTerm)) {
          return;
        }
        let parent = node.parent;
        while (parent) {
          visible.add(parent.key);
          parent = parent.parent;
        }
        const addAll = (current) => {
          visible.add(current.key);
          if (current.children) {
            current.children.forEach(addAll);
          }
        };
        addAll(node);
      });
      return visible;
    },
    // the rendered rows: open folders' children, plus a loading row under folders being loaded
    visibleRows() {
      const rows = [];
      const walk = (nodes) => {
        const shown = this.searchVisible ? nodes.filter((node) => this.searchVisible.has(node.key)) : nodes;
        shown.forEach((node, index) => {
          rows.push({
            ...node,
            setSize: shown.length,
            position: index + 1
          });
          if (!this.isOpen(node)) {
            return;
          }
          if (node.children) {
            walk(node.children);
          } else if (this.loading[node.key]) {
            rows.push({
              key: `${String(node.key)}:loading`,
              loading: true,
              level: node.level + 1
            });
          }
        });
      };
      walk(this.tree);
      return rows;
    },
    focusableRows() {
      return this.visibleRows.filter((row) => !row.loading);
    },
    currentFocusKey() {
      const keys = this.focusableRows.map((row) => row.key);
      if (this.focusKey !== null && keys.includes(this.focusKey)) {
        return this.focusKey;
      }
      if (this.currentActive !== void 0 && keys.includes(this.currentActive)) {
        return this.currentActive;
      }
      return keys.length ? keys[0] : null;
    }
  },
  props: {
    activatable: {
      type: Boolean,
      default: true
    },
    active: {
      type: [
        String,
        Number
      ]
    },
    checkboxes: {
      type: Boolean,
      default: false
    },
    checkboxesIconChecked: {
      type: String,
      default: "checkbox-marked-outline"
    },
    checkboxesIconIndeterminate: {
      type: String,
      default: "checkbox-intermediate"
    },
    checkboxesIconUnchecked: {
      type: String,
      default: "checkbox-blank-outline"
    },
    color: {
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    iconExpand: {
      type: String,
      default: "chevron-right"
    },
    iconFile: {
      type: String,
      default: "file"
    },
    iconFolderClosed: {
      type: String,
      default: "folder"
    },
    iconFolderOpen: {
      type: String,
      default: "folder-open"
    },
    iconLoading: {
      type: String,
      default: "loading"
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    indent: {
      type: String,
      default: "20px"
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: [
        Array,
        Object
      ],
      default() {
        return [];
      }
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    loadChildren: {
      type: Function
    },
    openAll: {
      type: Boolean,
      default: false
    },
    openOnClick: {
      type: Boolean,
      default: true
    },
    opened: {
      type: Array
    },
    roundness: {
      type: String,
      default: "md"
    },
    search: {
      type: String,
      default: ""
    },
    selected: {
      type: Array,
      default() {
        return [];
      }
    },
    selectionMode: {
      type: String,
      default: "leaf"
    },
    showIconFile: {
      type: Boolean,
      default: true
    },
    showIcons: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: "sm"
    },
    variant: {
      type: String,
      default: "soft"
    }
  },
  unmounted() {
    clearTimeout(this.typeAheadTimer);
  },
  methods: {
    // v-model:opened, else the items' own expanded flags, else everything with open-all
    initialOpened() {
      if (this.opened !== void 0) {
        return this.opened;
      }
      const keys = [];
      const items = Array.isArray(this.items) ? this.items : this.items ? [this.items] : [];
      const walk = (list, path) => list.forEach((item, index) => {
        if (!item || typeof item !== "object") {
          return;
        }
        const keyPath = path ? `${path}.${index}` : String(index);
        const hasChildren = Array.isArray(item.children) && item.children.length;
        if (this.openAll && hasChildren || item.expanded) {
          keys.push(item.value !== void 0 ? item.value : keyPath);
        }
        if (hasChildren) {
          walk(item.children, keyPath);
        }
      });
      walk(items, "");
      return keys;
    },
    isOpen(node) {
      if (!node.isFolder) {
        return false;
      }
      return this.searching ? !!node.children : this.currentOpened.has(node.key);
    },
    rowIcon(row) {
      if (!this.showIcons) {
        return null;
      }
      if (row.isFolder) {
        return row.icon || (this.isOpen(row) ? this.iconFolderOpen : this.iconFolderClosed);
      }
      return row.icon || (this.showIconFile ? this.iconFile : null);
    },
    rowCssClasses(row) {
      const baseCss = this.baseCss;
      const active = this.activatable && !row.loading && row.key === this.currentActive;
      return [
        `${baseCss}-row`,
        row.loading ? `${baseCss}-row-loading` : null,
        active ? [`${baseCss}-row-active`, this.makeUiColorVariant(this.color, this.variant)] : null,
        row.disabled ? "disabled" : null,
        !row.loading && !row.disabled ? "cursor-pointer" : null,
        this.makeBorderRadius(this.roundness),
        "flex",
        "align-items-center",
        "whitespace-nowrap"
      ];
    },
    slotProps(row) {
      const node = this.nodeMap.get(row.key);
      return {
        item: row.raw,
        value: row.key,
        level: row.level,
        open: this.isOpen(row),
        active: row.key === this.currentActive,
        checked: this.checkState(node) === true,
        folder: row.isFolder,
        disabled: row.disabled
      };
    },
    // the label split into matching and other parts, for highlighting the search term
    labelSegments(row) {
      const label = row.label;
      if (!this.searching) {
        return [{ text: label, match: false }];
      }
      const folded = fold(label);
      const start = folded.text.indexOf(this.searchTerm);
      if (start === -1) {
        return [{ text: label, match: false }];
      }
      const from = folded.map[start];
      const to = folded.map[start + this.searchTerm.length - 1] + 1;
      return [
        { text: folded.chars.slice(0, from).join(""), match: false },
        { text: folded.chars.slice(from, to).join(""), match: true },
        { text: folded.chars.slice(to).join(""), match: false }
      ].filter((segment) => segment.text !== "");
    },
    // selection: in leaf mode the model holds the leaves, folders show the state of their leaves
    leafKeys(node) {
      if (!node.children) {
        return [node.key];
      }
      return node.children.reduce((keys, child) => keys.concat(this.leafKeys(child)), []);
    },
    enabledLeafKeys(node) {
      if (!node.children) {
        return node.disabled ? [] : [node.key];
      }
      return node.children.reduce((keys, child) => keys.concat(this.enabledLeafKeys(child)), []);
    },
    // true, false or null (partly)
    checkState(node) {
      if (!node) {
        return false;
      }
      if (this.selectionMode === "independent" || !node.children) {
        return this.currentSelected.has(node.key);
      }
      const leaves = this.leafKeys(node);
      const checked = leaves.filter((key) => this.currentSelected.has(key)).length;
      if (checked === 0) {
        return false;
      }
      return checked === leaves.length ? true : null;
    },
    ariaChecked(row) {
      const state = this.checkState(this.nodeMap.get(row.key));
      return state === null ? "mixed" : String(state);
    },
    checkboxIcon(row) {
      const state = this.checkState(this.nodeMap.get(row.key));
      if (state === null) {
        return this.checkboxesIconIndeterminate;
      }
      return state ? this.checkboxesIconChecked : this.checkboxesIconUnchecked;
    },
    toggleChecked(key) {
      const node = this.nodeMap.get(key);
      if (!node || node.disabled || this.disabled) {
        return;
      }
      const selected = new Set(this.currentSelected);
      if (this.selectionMode === "independent" || !node.children) {
        if (selected.has(key)) {
          selected.delete(key);
        } else {
          selected.add(key);
        }
      } else {
        const leaves = this.enabledLeafKeys(node);
        const check = !leaves.every((leaf) => selected.has(leaf));
        leaves.forEach((leaf) => check ? selected.add(leaf) : selected.delete(leaf));
      }
      this.emitSelected(selected);
    },
    // emitted in tree order; values that no node has are kept at the end
    emitSelected(selected) {
      const ordered = this.nodes.map((node) => node.key).filter((key) => selected.has(key));
      const unknown = [...selected].filter((key) => !this.nodeMap.has(key));
      this.currentSelected = new Set(selected);
      this.$emit("update:selected", ordered.concat(unknown));
    },
    // opening and closing
    setOpen(key, open) {
      const node = this.nodeMap.get(key);
      if (!node || !node.isFolder || node.disabled || this.searching || this.currentOpened.has(key) === open) {
        return;
      }
      const opened = new Set(this.currentOpened);
      if (open) {
        opened.add(key);
        this.loadNode(node);
      } else {
        opened.delete(key);
      }
      this.currentOpened = opened;
      this.$emit("update:opened", [...opened]);
    },
    toggleOpen(key) {
      this.setOpen(key, !this.currentOpened.has(key));
    },
    loadNode(node) {
      if (!node.lazy || this.loaded[node.key] !== void 0 || this.loading[node.key] || !this.loadChildren) {
        return;
      }
      const key = node.key;
      this.loading = { ...this.loading, [key]: true };
      Promise.resolve(this.loadChildren(node.raw)).then((children) => {
        this.loaded = { ...this.loaded, [key]: Array.isArray(children) ? children : [] };
        if (this.selectionMode !== "independent" && this.currentSelected.has(key)) {
          this.$nextTick(() => {
            const loadedNode = this.nodeMap.get(key);
            if (loadedNode && loadedNode.children) {
              const selected = new Set(this.currentSelected);
              selected.delete(key);
              this.enabledLeafKeys(loadedNode).forEach((leaf) => selected.add(leaf));
              this.emitSelected(selected);
            }
          });
        }
      }).catch(() => {
        const opened = new Set(this.currentOpened);
        opened.delete(key);
        this.currentOpened = opened;
        this.$emit("update:opened", [...opened]);
      }).then(() => {
        const loading = { ...this.loading };
        delete loading[key];
        this.loading = loading;
      });
    },
    activate(row) {
      if (!this.activatable || row.disabled || row.key === this.currentActive) {
        return;
      }
      this.currentActive = row.key;
      this.$emit("update:active", row.key);
    },
    // pointer
    onRowClick(row, $event) {
      if (row.loading || row.disabled || this.disabled) {
        return;
      }
      this.focusKey = row.key;
      this.activate(row);
      if (row.isFolder && this.openOnClick) {
        this.toggleOpen(row.key);
      }
      this.$emit("item-click", { item: row.raw, key: row.key, level: row.level, $event });
    },
    onToggleClick(row) {
      if (row.disabled || this.disabled) {
        return;
      }
      this.focusKey = row.key;
      this.toggleOpen(row.key);
    },
    onCheckboxClick(row) {
      this.focusKey = row.key;
      this.toggleChecked(row.key);
    },
    onRowFocus(row) {
      if (!row.loading) {
        this.focusKey = row.key;
      }
    },
    // keyboard: the WAI-ARIA tree pattern, with a roving tabindex
    focusRow(key) {
      this.focusKey = key;
      this.$nextTick(() => {
        const index = this.visibleRows.findIndex((row) => row.key === key);
        const element = this.$el.querySelector(`[data-index="${index}"]`);
        if (element) {
          element.focus();
        }
      });
    },
    onKeyDown($event) {
      if (this.disabled || $event.defaultPrevented) {
        return;
      }
      const rows = this.focusableRows;
      const index = rows.findIndex((row2) => row2.key === this.currentFocusKey);
      const row = rows[index];
      if (!row) {
        return;
      }
      const node = this.nodeMap.get(row.key);
      const handled = () => {
        $event.preventDefault();
        $event.stopPropagation();
      };
      switch ($event.key) {
        case "ArrowDown":
          handled();
          if (index < rows.length - 1) {
            this.focusRow(rows[index + 1].key);
          }
          return;
        case "ArrowUp":
          handled();
          if (index > 0) {
            this.focusRow(rows[index - 1].key);
          }
          return;
        case "Home":
          handled();
          this.focusRow(rows[0].key);
          return;
        case "End":
          handled();
          this.focusRow(rows[rows.length - 1].key);
          return;
        case "ArrowRight":
          handled();
          if (!row.isFolder) {
            return;
          }
          if (!this.isOpen(row)) {
            this.setOpen(row.key, true);
          } else if (node.children && node.children.length) {
            const firstChild = rows[index + 1];
            if (firstChild && firstChild.level > row.level) {
              this.focusRow(firstChild.key);
            }
          }
          return;
        case "ArrowLeft":
          handled();
          if (row.isFolder && this.isOpen(row) && !this.searching) {
            this.setOpen(row.key, false);
          } else if (node.parent) {
            this.focusRow(node.parent.key);
          }
          return;
        case "Enter":
          handled();
          this.onRowClick(row, $event);
          return;
        case " ":
          handled();
          if (this.checkboxes) {
            this.toggleChecked(row.key);
          } else {
            this.onRowClick(row, $event);
          }
          return;
        case "*":
          handled();
          (node.parent ? node.parent.children : this.tree).forEach((sibling) => this.setOpen(sibling.key, true));
          return;
      }
      if ($event.key.length === 1 && !$event.ctrlKey && !$event.metaKey && !$event.altKey && $event.key.trim()) {
        handled();
        this.onTypeAhead($event.key, index);
      }
    },
    // the next visible node whose label starts with the typed text; a repeated letter cycles
    onTypeAhead(key, index) {
      clearTimeout(this.typeAheadTimer);
      this.typeAheadTimer = setTimeout(() => {
        this.typeAhead = "";
      }, TYPE_AHEAD_DELAY);
      const typed = fold(key).text;
      const repeated = this.typeAhead === typed;
      this.typeAhead = repeated ? typed : this.typeAhead + typed;
      const rows = this.focusableRows;
      const start = repeated || this.typeAhead.length === 1 ? index + 1 : index;
      for (let offset = 0; offset < rows.length; offset++) {
        const candidate = rows[(start + offset) % rows.length];
        if (fold(candidate.label).text.startsWith(this.typeAhead)) {
          this.focusRow(candidate.key);
          return;
        }
      }
    },
    // public
    expandAll() {
      const opened = new Set(this.currentOpened);
      this.nodes.forEach((node) => {
        if (node.children && !node.disabled) {
          opened.add(node.key);
        }
      });
      this.currentOpened = opened;
      this.$emit("update:opened", [...opened]);
    },
    // public
    collapseAll() {
      this.currentOpened = /* @__PURE__ */ new Set();
      this.$emit("update:opened", []);
    }
  }
};
const _hoisted_1$2 = ["data-index", "role", "tabindex", "aria-level", "aria-setsize", "aria-posinset", "aria-expanded", "aria-selected", "aria-checked", "aria-disabled", "aria-busy", "onClick", "onFocus"];
const _hoisted_2$1 = ["textContent"];
const _hoisted_3 = ["onClick"];
const _hoisted_4 = ["onClick"];
const _hoisted_5 = ["title"];
const _hoisted_6 = ["textContent"];
function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    role: "tree",
    "aria-multiselectable": $props.checkboxes ? "true" : null,
    inert: $props.inert,
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle),
    onKeydown: $options.onKeyDown
  }, {
    default: withCtx(() => [
      createElementVNode("ul", {
        role: "none",
        class: normalizeClass([`${$data.baseCss}-list`])
      }, [
        (openBlock(true), createElementBlock(Fragment, null, renderList($options.visibleRows, (row, index) => {
          return openBlock(), createElementBlock("li", {
            key: row.key,
            "data-index": index,
            role: row.loading ? "none" : "treeitem",
            tabindex: row.loading ? null : row.key === $options.currentFocusKey && !$props.disabled ? 0 : -1,
            "aria-level": row.loading ? null : row.level + 1,
            "aria-setsize": row.loading ? null : row.setSize,
            "aria-posinset": row.loading ? null : row.position,
            "aria-expanded": row.loading || !row.isFolder ? null : $options.isOpen(row) ? "true" : "false",
            "aria-selected": row.loading || !$props.activatable ? null : row.key === $data.currentActive ? "true" : "false",
            "aria-checked": row.loading || !$props.checkboxes ? null : $options.ariaChecked(row),
            "aria-disabled": row.loading || !row.disabled ? null : "true",
            "aria-busy": row.loading ? null : $data.loading[row.key] ? "true" : null,
            class: normalizeClass($options.rowCssClasses(row)),
            onClick: ($event) => $options.onRowClick(row, $event),
            onFocus: ($event) => $options.onRowFocus(row)
          }, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(row.level, (level) => {
              return openBlock(), createElementBlock("span", {
                key: level,
                class: normalizeClass([`${$data.baseCss}-indent`, "flex-shrink-0"])
              }, null, 2);
            }), 128)),
            row.loading ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createElementVNode("span", {
                class: normalizeClass([`${$data.baseCss}-toggle`, "flex-shrink-0"])
              }, null, 2),
              createVNode(_component_bc_icon, {
                name: $props.iconLoading,
                provider: $props.iconProvider,
                class: normalizeClass([`${$data.baseCss}-loading-icon`, "mx-1"])
              }, null, 8, ["name", "provider", "class"]),
              createElementVNode("span", {
                class: normalizeClass(["opacity-70", "truncate"]),
                textContent: toDisplayString($options.currentLabels.loading)
              }, null, 8, _hoisted_2$1)
            ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
              createElementVNode("span", {
                class: normalizeClass([`${$data.baseCss}-toggle`, "flex-shrink-0", "flex", "align-items-center", "justify-content-center"]),
                onClick: withModifiers(($event) => $options.onToggleClick(row), ["stop"])
              }, [
                row.isFolder ? (openBlock(), createBlock(_component_bc_icon, {
                  key: 0,
                  name: $props.iconExpand,
                  provider: $props.iconProvider,
                  class: normalizeClass([`${$data.baseCss}-toggle-icon`, $options.isOpen(row) ? `${$data.baseCss}-toggle-icon-open` : null])
                }, null, 8, ["name", "provider", "class"])) : createCommentVNode("", true)
              ], 10, _hoisted_3),
              $props.checkboxes ? (openBlock(), createElementBlock("span", {
                key: 0,
                class: normalizeClass([`${$data.baseCss}-checkbox`, "flex-shrink-0", "flex", "align-items-center"]),
                onClick: withModifiers(($event) => $options.onCheckboxClick(row), ["stop"])
              }, [
                createVNode(_component_bc_icon, {
                  name: $options.checkboxIcon(row),
                  provider: $props.iconProvider
                }, null, 8, ["name", "provider"])
              ], 10, _hoisted_4)) : createCommentVNode("", true),
              renderSlot(_ctx.$slots, "prepend", mergeProps({ ref_for: true }, $options.slotProps(row)), () => [
                $options.rowIcon(row) ? (openBlock(), createBlock(_component_bc_icon, {
                  key: 0,
                  name: $options.rowIcon(row),
                  provider: $props.iconProvider,
                  class: normalizeClass([`${$data.baseCss}-icon`, "mx-1", "flex-shrink-0"])
                }, null, 8, ["name", "provider", "class"])) : createCommentVNode("", true)
              ]),
              createElementVNode("span", {
                class: normalizeClass([`${$data.baseCss}-label`, "truncate", "flex-grow-1", $options.rowIcon(row) || _ctx.$slots.prepend ? null : "pl-1"]),
                title: row.label
              }, [
                renderSlot(_ctx.$slots, "label", mergeProps({ ref_for: true }, $options.slotProps(row)), () => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($options.labelSegments(row), (segment, segmentIndex) => {
                    return openBlock(), createElementBlock(Fragment, { key: segmentIndex }, [
                      segment.match ? (openBlock(), createElementBlock("mark", {
                        key: 0,
                        class: normalizeClass([`${$data.baseCss}-match`]),
                        textContent: toDisplayString(segment.text)
                      }, null, 10, _hoisted_6)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                        createTextVNode(toDisplayString(segment.text), 1)
                      ], 64))
                    ], 64);
                  }), 128))
                ])
              ], 10, _hoisted_5),
              renderSlot(_ctx.$slots, "append", mergeProps({ ref_for: true }, $options.slotProps(row)))
            ], 64))
          ], 42, _hoisted_1$2);
        }), 128))
      ], 2),
      $options.searching && $options.visibleRows.length === 0 ? (openBlock(), createBlock(_component_bc_container, {
        key: 0,
        class: normalizeClass(["p-2", "opacity-70"]),
        textContent: toDisplayString($options.currentLabels.noResults)
      }, null, 8, ["textContent"])) : createCommentVNode("", true)
    ]),
    _: 3
  }, 8, ["aria-multiselectable", "inert", "class", "style", "onKeydown"]);
}
const BcTreeview = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$2]]);
BcTreeview.install = (Vue) => {
  Vue.component(BcTreeview.name, BcTreeview);
};
const DEFAULT_LABELS = {
  clear: "Remove all files",
  remove: "Remove {name}"
};
const _sfc_main$1 = {
  name: "BcUpload",
  mixins: [
    methods
  ],
  data() {
    return {
      key: 0,
      src: null,
      files: null,
      fileTooBig: false,
      fileNotAllowed: false,
      previewNotAvailable: true,
      id: `bc-upload-${this.uuid()}`,
      baseCss: this.componentBaseCss("upload")
    };
  },
  computed: {
    currentLabels() {
      return {
        ...DEFAULT_LABELS,
        ...this.labels
      };
    },
    componentCssClasses() {
      return [
        this.baseCss,
        this.block ? null : ["inline-block", "align-middle"],
        this.disabled && !this.inert ? "disabled" : null,
        "select-none"
      ];
    },
    innerWrapperCssClasses() {
      return [
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness)
      ];
    },
    componentStyle() {
      return {
        width: this.width
      };
    },
    isReady() {
      const files = this.files;
      return files && files.length && this.src;
    }
  },
  props: {
    block: {
      type: Boolean,
      default: true
    },
    clearable: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: "primary"
    },
    colorFileTooBig: {
      type: String,
      default: "danger"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: "md"
    },
    fileListImageThumbnailSize: {
      type: String,
      default: "48px"
    },
    fileListMaxHeight: {
      type: String
    },
    hint: {
      type: String
    },
    iconClearable: {
      type: String,
      default: "close-circle"
    },
    iconFile: {
      type: String,
      default: "file"
    },
    iconFileTooBig: {
      type: String,
      default: "alert"
    },
    iconLeft: {
      type: String
    },
    iconProvider: {
      type: String,
      default: "mdi"
    },
    iconRight: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String,
      default: "Choose File..."
    },
    labels: {
      type: Object,
      default() {
        return {};
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    labelsFontWeight: {
      type: String,
      default: "normal"
    },
    loading: {
      type: Boolean,
      default: false
    },
    maxFileSize: {
      type: Number
    },
    messageFileTooBig: {
      type: String,
      default: "File too big. Choose a smaller file"
    },
    mimeTypes: {
      type: Array,
      default: () => {
        return [];
      }
    },
    multiple: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    roundness: {
      type: String,
      default: "full"
    },
    size: {
      type: String,
      default: "sm"
    },
    sizes: {
      type: Array,
      default() {
        return [
          "Bytes",
          "KB",
          "MB",
          "GB",
          "TB",
          "PB",
          "EB",
          "ZB",
          "YB"
        ];
      }
    },
    variant: {
      type: String,
      default: "solid"
    },
    width: {
      type: String
    }
  },
  methods: {
    getInputFileNode() {
      return this.$el.querySelector(`input[type="file"]`);
    },
    clickUploadInput() {
      this.getInputFileNode().click();
    },
    getFileList() {
      return this.getInputFileNode().files;
    },
    getFileData() {
      this.files = this.getFileList();
      this.getBase64();
    },
    format(bytes, decimals2 = 2) {
      if (bytes === 0) {
        return "0 Bytes";
      }
      const k = 1024;
      const dm = decimals2 < 0 ? 0 : decimals2;
      const sizes = this.sizes;
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
    },
    isImage(index) {
      return this.files.item(index).type.includes("image");
    },
    isText(index) {
      return this.files.item(index).type.includes("text");
    },
    reset() {
      this.src = null;
      this.files = null;
      this.fileTooBig = false;
      this.fileNotAllowed = false;
      this.resetForm();
      this.$emit("clear", new DataTransfer().files);
    },
    resetForm() {
      this.$el.querySelector(`form`).reset();
    },
    removeFile(index) {
      const list = new DataTransfer();
      const newFileList = Array.from(this.files);
      newFileList.splice(index, 1);
      newFileList.forEach((file) => {
        list.items.add(file);
      });
      if (!list.files.length) {
        this.reset();
      } else {
        this.files = list.files;
        this.$emit("files", this.files);
      }
    },
    getBase64() {
      Array.from(this.files).forEach((file, index) => {
        const reader = new FileReader();
        const type = this.files.item(index).type;
        this.src = null;
        if (this.mimeTypes.length && !this.mimeTypes.includes(type)) {
          this.fileNotAllowed = true;
          return;
        }
        if (this.isText(index)) {
          reader.readAsText(this.files.item(index));
        } else {
          reader.readAsDataURL(this.files.item(index));
        }
        reader.onload = () => {
          const size = this.files.item(index).size;
          const maxFileSize = this.maxFileSize;
          this.files.item(index).result = reader.result;
          this.files.item(index).sizeFormatted = this.format(size);
          this.src = reader.result;
          this.fileTooBig = false;
          this.fileNotAllowed = false;
          this.key++;
          if (size > maxFileSize) {
            this.fileTooBig = true;
            this.files.item(index).fileTooBig = true;
          }
        };
        reader.onerror = (error) => {
          console.error(error);
        };
      });
      this.$emit("files", this.files);
    }
  }
};
const _hoisted_1$1 = ["name", "id", "accept", "disabled", "multiple"];
const _hoisted_2 = ["title", "aria-label", "onClick"];
function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_btn = resolveComponent("bc-btn");
  const _component_bc_async_form = resolveComponent("bc-async-form");
  const _component_bc_container = resolveComponent("bc-container");
  const _component_bc_table_layout_cell = resolveComponent("bc-table-layout-cell");
  const _component_bc_table_layout_row = resolveComponent("bc-table-layout-row");
  const _component_bc_table_layout = resolveComponent("bc-table-layout");
  const _component_bc_text_field_label = resolveComponent("bc-text-field-label");
  const _component_bc_avatar = resolveComponent("bc-avatar");
  const _component_bc_icon = resolveComponent("bc-icon");
  const _component_bc_list_item_icon = resolveComponent("bc-list-item-icon");
  const _component_bc_list_item_content_title = resolveComponent("bc-list-item-content-title");
  const _component_bc_list_item_content_sub_title = resolveComponent("bc-list-item-content-sub-title");
  const _component_bc_list_item_content = resolveComponent("bc-list-item-content");
  const _component_bc_list_item = resolveComponent("bc-list-item");
  const _component_bc_list = resolveComponent("bc-list");
  const _component_bc_card_text = resolveComponent("bc-card-text");
  const _component_bc_card = resolveComponent("bc-card");
  return openBlock(), createBlock(_component_bc_container, {
    "data-upload": $props.name,
    inert: $props.inert || $props.loading,
    block: $props.block ? "block" : "inline-block",
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      createVNode(_component_bc_container, {
        class: normalizeClass($options.innerWrapperCssClasses)
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_table_layout, {
            role: "none",
            "y-align": "middle"
          }, {
            default: withCtx(() => [
              createVNode(_component_bc_table_layout_row, { role: "none" }, {
                default: withCtx(() => [
                  createVNode(_component_bc_table_layout_cell, {
                    role: "none",
                    "x-align": "left"
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_container, {
                        tag: "label",
                        for: $data.id,
                        class: normalizeClass(["block", "w-full"])
                      }, {
                        default: withCtx(() => [
                          createVNode(_component_bc_async_form, { "form-data": {} }, {
                            default: withCtx(() => [
                              createVNode(_component_bc_btn, {
                                block: "",
                                onClick: $options.clickUploadInput,
                                class: normalizeClass([$props.clearable ? "border-noround-right" : null]),
                                "icon-provider": $props.iconProvider,
                                elevation: "none",
                                roundness: $props.roundness,
                                "icon-left": $props.iconLeft,
                                "icon-right": $props.iconRight,
                                loading: $props.loading,
                                "font-weight": $props.labelsFontWeight,
                                uppercase: $props.labelsUppercase,
                                size: $props.size,
                                color: $props.color,
                                variant: $props.variant
                              }, {
                                default: withCtx(() => [
                                  createTextVNode(toDisplayString($props.label), 1)
                                ]),
                                _: 1
                              }, 8, ["onClick", "class", "icon-provider", "roundness", "icon-left", "icon-right", "loading", "font-weight", "uppercase", "size", "color", "variant"]),
                              (openBlock(), createElementBlock("input", {
                                onChange: _cache[0] || (_cache[0] = (...args) => $options.getFileData && $options.getFileData(...args)),
                                key: $data.key,
                                type: "file",
                                name: $props.name,
                                id: $data.id,
                                accept: $props.mimeTypes.join(","),
                                disabled: $props.disabled,
                                class: normalizeClass(["appearance-none", "hidden"]),
                                multiple: $props.multiple ? "multiple" : null,
                                tabindex: "-1"
                              }, null, 40, _hoisted_1$1))
                            ]),
                            _: 1
                          })
                        ]),
                        _: 1
                      }, 8, ["for"])
                    ]),
                    _: 1
                  }),
                  $props.clearable ? (openBlock(), createBlock(_component_bc_table_layout_cell, {
                    key: 0,
                    role: "none",
                    "x-align": "left",
                    class: normalizeClass([`${$data.baseCss}-clearable-cell`])
                  }, {
                    default: withCtx(() => [
                      createVNode(_component_bc_btn, {
                        block: "",
                        onClick: $options.reset,
                        "aria-label": $options.currentLabels.clear,
                        title: $options.currentLabels.clear,
                        inert: !$options.isReady || $props.loading,
                        "icon-provider": $props.iconProvider,
                        icon: $props.iconClearable,
                        elevation: "none",
                        roundness: $props.roundness,
                        size: $props.size,
                        color: $props.color,
                        variant: $props.variant,
                        class: normalizeClass(["border-noround-left"])
                      }, null, 8, ["onClick", "aria-label", "title", "inert", "icon-provider", "icon", "roundness", "size", "color", "variant"])
                    ]),
                    _: 1
                  }, 8, ["class"])) : createCommentVNode("", true)
                ]),
                _: 1
              })
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["class"]),
      createVNode(_component_bc_text_field_label, {
        text: $props.hint,
        class: normalizeClass(["text-right", $props.labelsUppercase ? "uppercase" : null, "mt-1", $options.isReady ? "mb-1" : null, _ctx.makeFontWeight($props.labelsFontWeight)])
      }, null, 8, ["text", "class"]),
      $options.isReady ? (openBlock(), createBlock(_component_bc_card, {
        key: $data.key,
        elevation: $props.elevation
      }, {
        default: withCtx(() => [
          createVNode(_component_bc_card_text, null, {
            default: withCtx(() => [
              createVNode(_component_bc_list, {
                divider: "",
                "max-height": $props.fileListMaxHeight
              }, {
                default: withCtx(() => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList($data.files, (file, index) => {
                    return openBlock(), createBlock(_component_bc_list_item, {
                      key: index,
                      class: normalizeClass([file.fileTooBig ? _ctx.makeUiColorVariant($props.colorFileTooBig, "solid") : null])
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_bc_list_item_icon, null, {
                          default: withCtx(() => [
                            $options.isImage(index) ? (openBlock(), createBlock(_component_bc_avatar, {
                              key: 0,
                              tile: "",
                              block: "",
                              size: $props.fileListImageThumbnailSize,
                              elevation: $props.elevation,
                              src: file.result,
                              "border-width": 0
                            }, null, 8, ["size", "elevation", "src"])) : (openBlock(), createBlock(_component_bc_icon, {
                              key: 1,
                              name: file.fileTooBig ? $props.iconFileTooBig : $props.iconFile
                            }, null, 8, ["name"]))
                          ]),
                          _: 2
                        }, 1024),
                        createVNode(_component_bc_list_item_content, null, {
                          default: withCtx(() => [
                            createVNode(_component_bc_list_item_content_title, {
                              textContent: toDisplayString(file.name)
                            }, null, 8, ["textContent"]),
                            createVNode(_component_bc_list_item_content_sub_title, {
                              textContent: toDisplayString(file.sizeFormatted),
                              class: normalizeClass(["opacity-75"])
                            }, null, 8, ["textContent"]),
                            file.fileTooBig ? (openBlock(), createBlock(_component_bc_list_item_content_sub_title, {
                              key: 0,
                              textContent: toDisplayString($props.messageFileTooBig)
                            }, null, 8, ["textContent"])) : createCommentVNode("", true)
                          ]),
                          _: 2
                        }, 1024),
                        $props.clearable ? (openBlock(), createBlock(_component_bc_list_item_icon, { key: 0 }, {
                          default: withCtx(() => [
                            createElementVNode("button", {
                              type: "button",
                              title: $options.currentLabels.remove.replace("{name}", file.name),
                              "aria-label": $options.currentLabels.remove.replace("{name}", file.name),
                              class: normalizeClass([`${$data.baseCss}-remove`, "cursor-pointer"]),
                              onClick: ($event) => $options.removeFile(index)
                            }, [
                              createVNode(_component_bc_icon, { name: $props.iconClearable }, null, 8, ["name"])
                            ], 10, _hoisted_2)
                          ]),
                          _: 2
                        }, 1024)) : createCommentVNode("", true)
                      ]),
                      _: 2
                    }, 1032, ["class"]);
                  }), 128))
                ]),
                _: 1
              }, 8, ["max-height"])
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["elevation"])) : createCommentVNode("", true)
    ]),
    _: 1
  }, 8, ["data-upload", "inert", "block", "class", "style"]);
}
const BcUpload = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render$1]]);
BcUpload.install = (Vue) => {
  Vue.component(BcUpload.name, BcUpload);
};
const _sfc_main = {
  name: "BcVid",
  mixins: [
    methods
  ],
  data() {
    return {
      baseCss: this.componentBaseCss("vid")
    };
  },
  computed: {
    componentStyle() {
      return {
        aspectRatio: this.calculateAspectRatio(this.width, this.height)
      };
    },
    componentCssClasses() {
      return [
        this.baseCss
      ];
    }
  },
  props: {
    src: {
      type: String,
      required: true
    },
    // the frame's name for screen readers
    title: {
      type: String,
      default: "Video"
    },
    width: {
      type: Number,
      default: 560
    },
    height: {
      type: Number,
      default: 314
    }
  }
};
const _hoisted_1 = ["title", "src"];
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_bc_container = resolveComponent("bc-container");
  return openBlock(), createBlock(_component_bc_container, {
    class: normalizeClass($options.componentCssClasses),
    style: normalizeStyle($options.componentStyle)
  }, {
    default: withCtx(() => [
      createElementVNode("iframe", {
        title: $props.title,
        onLoad: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("load", { $event, src: this.src })),
        class: normalizeClass(["h-full", "w-full"]),
        src: $props.src,
        seamless: "",
        frameborder: "0",
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
        allowfullscreen: ""
      }, null, 40, _hoisted_1)
    ]),
    _: 1
  }, 8, ["class", "style"]);
}
const BcComponentTemplate = /* @__PURE__ */ _export_sfc(_sfc_main, [["render", _sfc_render]]);
BcComponentTemplate.install = (Vue) => {
  Vue.component(BcComponentTemplate.name, BcComponentTemplate);
};
const components = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  BcAlert: ComponentTemplate$4,
  BcAmbientImage,
  BcApp,
  BcAsyncForm,
  BcAutocomplete,
  BcAvatar,
  BcAvatarGroup,
  BcBadge,
  BcBanner,
  BcBottomNavigation,
  BcBottomSheet,
  BcBrandColor,
  BcBreadcrumbs,
  BcBreadcrumbsItem,
  BcBtn,
  BcBtnGroup,
  BcCalendar,
  BcCard,
  BcCardActions,
  BcCardText,
  BcCardTitle,
  BcCarousel,
  BcCarouselSlide,
  BcCheckbox,
  BcCheckboxGroup,
  BcChip,
  BcChipInput,
  BcCollapsible,
  BcCollapsibleItem,
  BcColorPicker,
  BcCommandPalette,
  BcContainer: ComponentTemplate$3,
  BcContextMenu,
  BcDataTable,
  BcDatePicker,
  BcDialogBox,
  BcDivider,
  BcDropdown,
  BcEmpty: ComponentTemplate$2,
  BcFlag,
  BcGrid,
  BcGridCol: ComponentTemplate$1,
  BcHeading,
  BcIcon,
  BcKbd,
  BcKnob,
  BcKpi,
  BcLayout,
  BcLazyImage,
  BcList,
  BcListItem,
  BcListItemContent,
  BcListItemContentSubTitle,
  BcListItemContentTitle,
  BcListItemIcon,
  BcLoadingOverlay,
  BcLoremIpsum,
  BcMeterGroup,
  BcMeterGroupItem,
  BcMultilineEllipsis,
  BcNavigatorOnline: _sfc_main$J,
  BcNotification,
  BcOtpInput,
  BcPager,
  BcPopover,
  BcPricingPlan,
  BcPricingTable,
  BcProgressbar,
  BcPullToRefresh,
  BcRadio,
  BcRadioGroup,
  BcRangeSlider,
  BcRating,
  BcReactiveStyle: _sfc_main$w,
  BcSkeletonLoader: ComponentTemplate,
  BcSlider,
  BcSnackbar,
  BcSparklines,
  BcSpeedDial,
  BcSplitBtn,
  BcSplitter,
  BcSplitterPane,
  BcStepper,
  BcStepperStep,
  BcSvgIcon,
  BcSwitcher,
  BcSystemBar,
  BcTableLayout,
  BcTableLayoutCell,
  BcTableLayoutRow,
  BcTabs,
  BcTabsPanel,
  BcTerminal,
  BcTextField,
  BcTextFieldLabel,
  BcTimePicker,
  BcTimeline,
  BcToolbar,
  BcToolbarActions,
  BcToolbarIcon,
  BcToolbarTitle,
  BcTooltip,
  BcTreeview,
  BcUpload,
  BcVid: BcComponentTemplate,
  BcqUi: BcUi
}, Symbol.toStringTag, { value: "Module" }));
function BcqUi(Vue) {
  Vue.use(BcUi, {
    components
  });
}
export {
  BcqUi as default
};
