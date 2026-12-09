import type { Lang } from "../../i18n";
import type { CrestMode, PipelineMode } from "../../types/types";

export type ToolViewCtx = {
  // i18n / html helpers
  t: (en: string, ru?: string, ua?: string) => string;
  escapeHtml: (s: string) => string;
  tipAttr: (en: string, ru: string, ua: string) => string;
  helpHtml: (en: string, ru: string, ua: string) => string;

  // state
  currentLang: Lang;
  currentMode: CrestMode;
  pipeline: PipelineMode;
  pixelPreset: string;
  advancedOpen: boolean;

  // computed view data
  cropLabel: string;
  trueW: number;
  trueH: number;
  templateName: string;
};

export function renderToolView(ctx: ToolViewCtx): string {
  const { t, escapeHtml, tipAttr, helpHtml } = ctx;
  const isPixel = ctx.pipeline === "pixel";

  return `
      <section class="tool">
        <div id="dropOverlay" class="drop-overlay" aria-hidden="true">
          <div class="drop-overlay-card">
            <div class="drop-overlay-title">${escapeHtml(t("Drop image to upload", "Отпустите, чтобы загрузить", "Відпустіть, щоб завантажити"))}</div>
            <div class="drop-overlay-sub">${escapeHtml(t("You can also paste with Ctrl+V", "Также можно вставить через Ctrl+V", "Також можна вставити через Ctrl+V"))}</div>
          </div>
        </div>

        <div class="toolbar">
          <label class="btn primary">
            <img class="ico ico-fixed-black" src="/icons/upload.svg" width="16" height="16" alt="" aria-hidden="true"/>
            ${escapeHtml(t("Upload image","Загрузить","Завантажити"))}
            <input data-testid="upload-input" id="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" />
          </label>

          <button data-testid="download" id="download" class="btn primary" disabled>
            <img class="ico ico-fixed-black" src="/icons/download.svg" width="16" height="16" alt="" aria-hidden="true"/>
            ${escapeHtml(t("Download BMPs","Скачать BMP","Зберегти BMP"))}
          </button>

          <div class="share-wrap">
            <button data-testid="share" id="share" class="btn primary" disabled>
              <img class="ico ico-fixed-black" src="/icons/send.svg" width="16" height="16" alt="" aria-hidden="true"/>
              ${escapeHtml(t("Send","Отправить","Надіслати"))}
            </button>
          </div>

          <div class="sep"></div>

          <div class="select" ${tipAttr(
            "Select layout: 24×12 (clan+alliance) or 16×12 (clan only). Download includes upload‑ready BMP files.",
            "Выберите разметку: 24×12 (клан+альянс) или 16×12 (только клан). При скачивании будут файлы, готовые для загрузки.",
            "Оберіть розмітку: 24×12 (клан+альянс) або 16×12 (лише клан). При завантаженні будуть файли, готові для завантаження."
          )}>
            <span class="lbl-ico"><img class="ico" src="/icons/size.svg" width="18" height="18" alt="" aria-hidden="true"/></span>
            <select data-testid="mode" id="mode">
              <option value="ally_clan" ${ctx.currentMode === "ally_clan" ? "selected" : ""}>${escapeHtml(t("24×12","24×12","24×12"))}</option>
              <option value="only_clan" ${ctx.currentMode === "only_clan" ? "selected" : ""}>${escapeHtml(t("16×12","16×12","16×12"))}</option>
            </select>
          </div>

          <div class="select" ${tipAttr(
            "Choose conversion type: Modern (image-q) or Pixel (fixed 256 palette + ordered dither)",
            "Выберите тип конвертации: Modern (image-q) или Pixel (фикс. палитра 256 + ordered dither)",
            "Оберіть тип конвертації: Modern (image-q) або Pixel (фікс. палітра 256 + ordered dither)"
          )}>
            <span class="lbl-ico"><img class="ico" src="/icons/mode.svg" width="18" height="18" alt="" aria-hidden="true"/></span>
            <select data-testid="pipeline" id="pipeline">
              <option value="old" ${ctx.pipeline === "old" ? "selected" : ""}>${escapeHtml(t("Modern"))}</option>
              <option value="pixel" ${ctx.pipeline === "pixel" ? "selected" : ""}>${escapeHtml(t("Pixel"))}</option>
            </select>
          </div>

          <div class="select" ${tipAttr(
            "Quick settings for converting to BMP 256 colors (depends on Conversion)",
            "Быстрые настройки конвертации в BMP 256 цветов (зависят от Конвертации)",
            "Швидкі налаштування конвертації в BMP 256 кольорів (залежать від Конвертації)"
          )}>
            <span class="lbl-ico"><img class="ico" src="/icons/preset.svg" width="18" height="18" alt="" aria-hidden="true"/></span>
            <select data-testid="preset" id="preset">
              ${isPixel
                ? `
                  <option value="pixel-clean" ${ctx.pixelPreset === "pixel-clean" ? "selected" : ""}>${escapeHtml(t("Clean"))}</option>
                  <option value="pixel-crisp" ${ctx.pixelPreset === "pixel-crisp" ? "selected" : ""}>${escapeHtml(t("Crisp"))}</option>
                  <option value="pixel-stable" ${ctx.pixelPreset === "pixel-stable" ? "selected" : ""}>${escapeHtml(t("Stable"))}</option>
                  <option value="pixel-indexed" ${ctx.pixelPreset === "pixel-indexed" ? "selected" : ""}>${escapeHtml(t("Indexed"))}</option>`
                : `
                  <option value="balanced" selected>${escapeHtml(t("Balanced","Баланс","Баланс"))}</option>
                  <option value="simple">${escapeHtml(t("Simple","Обычно","Простий"))}</option>
                  <option value="complex">${escapeHtml(t("Complex","Сложная","Складна"))}</option>
                  <option value="legacy">${escapeHtml(t("Legacy","Legacy","Legacy"))}</option>
                `}
            </select>
          </div>

          <label class="toggle compact" ${tipAttr(
            "More conversion controls for 24×12 icons",
            "Больше настроек конвертации для иконки 24×12",
            "Більше налаштувань конвертації для іконки 24×12"
          )}>
            <span class="lbl-ico"><img class="ico" src="/icons/settings.svg" width="16" height="16" alt="" aria-hidden="true"/>${escapeHtml(t("Advanced","Дополнительно","Додатково"))}</span>
            <input data-testid="advanced" id="advanced" type="checkbox" ${ctx.advancedOpen ? "checked" : ""} />
            <span class="track"><span class="thumb"></span></span>
          </label>

          <button data-testid="reset-toolbar" id="resetToolbar" class="btn reset-toolbar ${ctx.advancedOpen ? "" : "hidden"}" disabled>${escapeHtml(t("Reset","Сброс","Скинути"))}</button>


          <!-- Load by URL: keep at the very end of the toolbar so it appears on the bottom row -->
          <div class="url-load toolbar-bottom">
            <div class="url-row">
              <input
                data-testid="url-input"
                id="url"
                class="input"
                type="url"
                placeholder="${escapeHtml(t("Image URL (http/https)","URL картинки (http/https)","URL картинки (http/https)"))}"
                ${tipAttr(
                  "Load an image from a direct URL. Some sites block access due to CORS.",
                  "Загрузить картинку по прямому URL. Некоторые сайты блокируют доступ (CORS).",
                  "Завантажити картинку за прямим URL. Деякі сайти блокують доступ (CORS)."
                )}
              />
              <button data-testid="load-url" id="loadUrl" class="btn">${escapeHtml(t("Load","Загрузить","Завантажити"))}</button>
            </div>
            <div data-testid="url-error" id="urlError" class="muted hidden" aria-live="polite"></div>
          </div>
        
          <div class="toolbarhint muted">
            ${escapeHtml(t("Tip: paste (Ctrl+V) or drag & drop an image anywhere on the page.", "Подсказка: вставьте (Ctrl+V) или перетащите картинку в любое место страницы.", "Підказка: вставте (Ctrl+V) або перетягніть картинку в будь-яке місце сторінки."))}
          </div>
</div>

        <div id="advancedPanel" class="advanced ${ctx.advancedOpen ? "" : "hidden"}">
          <div class="adv-top">
            <div id="smoothingRow" class="select">
              <span class="lbl">
                ${escapeHtml(t("Smoothing","Сглаживание","Згладжування"))}
                ${helpHtml(
                  "Adds a subtle pixel pattern to smooth color transitions in a 24×12 256-color BMP.",
                  "Добавляет лёгкий пиксельный узор, чтобы сгладить переходы цветов в BMP 256 (24×12).",
                  "Додає легкий піксельний візерунок, щоб згладити переходи кольорів у BMP 256 (24×12)."
                )}
              </span>
              <select id="dither">
                <option value="none">${escapeHtml(t("Off","Выкл","Вимк"))}</option>
                <option value="ordered4" selected>${escapeHtml(t("Pattern 4×4","Шаблон 4×4","Візерунок 4×4"))}</option>
                <option value="ordered8">${escapeHtml(t("Pattern 8×8","Шаблон 8×8","Візерунок 8×8"))}</option>
                <option value="atkinson">${escapeHtml(t("Smooth (Atkinson)","Плавно (Atkinson)","Плавно (Atkinson)"))}</option>
                <option value="floyd">${escapeHtml(t("Smooth (Floyd–Steinberg)","Плавно (Floyd–Steinberg)","Плавно (Floyd–Steinberg)"))}</option>
              </select>
            </div>

            <div class="range" id="strengthRow">
              <span class="lbl">
                ${escapeHtml(t("Strength","Сила","Сила"))}
                ${helpHtml(
                  "Controls how strong the smoothing pattern is. Lower = cleaner pixels, higher = smoother gradients.",
                  "Насколько сильное сглаживание. Ниже = чище пиксели, выше = плавнее переходы.",
                  "Наскільки сильне згладжування. Нижче = чистіші пікселі, вище = плавніші переходи."
                )}
              </span>
              <input id="ditherAmt" type="range" min="0" max="100" value="55" />
              <b><span id="ditherAmtVal">55</span>%</b>
            </div>

            <div class="range" id="brightnessRow">
              <div class="opt-head">
                <span class="opt-name" aria-label="${escapeHtml(t("Brightness","Яркость","Яскравість"))}"><img class="ico" src="/icons/brightness.svg" width="16" height="16" alt="${escapeHtml(t("Brightness","Яркость","Яскравість"))}"/></span>
                ${helpHtml(
                  "Adjusts brightness before conversion.",
                  "Регулирует яркость перед конвертацией.",
                  "Регулює яскравість перед конвертацією."
                )}
              </div>
              <div class="range-step">
                <button id="brightnessMinus" class="btn step" type="button" aria-label="${escapeHtml(t("Decrease brightness","Уменьшить яркость","Зменшити яскравість"))}">−</button>
                <input id="brightness" type="range" min="-50" max="50" value="0" />
                <button id="brightnessPlus" class="btn step" type="button" aria-label="${escapeHtml(t("Increase brightness","Увеличить яркость","Збільшити яскравість"))}">+</button>
              </div>
              <b><span id="brightnessVal">0</span></b>
            </div>

            <div class="range" id="contrastRow">
              <div class="opt-head">
                <span class="opt-name" aria-label="${escapeHtml(t("Contrast","Контраст","Контраст"))}"><img class="ico" src="/icons/contrast.svg" width="16" height="16" alt="${escapeHtml(t("Contrast","Контраст","Контраст"))}"/></span>
                ${helpHtml(
                  "Adjusts contrast before conversion.",
                  "Регулирует контраст перед конвертацией.",
                  "Регулює контраст перед конвертацією."
                )}
              </div>
              <div class="range-step">
                <button id="contrastMinus" class="btn step" type="button" aria-label="${escapeHtml(t("Decrease contrast","Уменьшить контраст","Зменшити контраст"))}">−</button>
                <input id="contrast" type="range" min="-50" max="50" value="0" />
                <button id="contrastPlus" class="btn step" type="button" aria-label="${escapeHtml(t("Increase contrast","Увеличить контраст","Збільшити контраст"))}">+</button>
              </div>
              <b><span id="contrastVal">0</span></b>
            </div>

            <div class="btn-group adv-actions">
              <button id="rotL" class="btn" aria-label="${escapeHtml(t("Rotate left","Повернуть влево","Повернути ліворуч"))}">
                <img class="ico" src="/icons/rotate-left.svg" width="16" height="16" alt="" aria-hidden="true"/>
                <span class="rot-label">90°</span>
              </button>
              <button id="rotR" class="btn" aria-label="${escapeHtml(t("Rotate right","Повернуть вправо","Повернути праворуч"))}">
                <img class="ico" src="/icons/rotate-right.svg" width="16" height="16" alt="" aria-hidden="true"/>
                <span class="rot-label">90°</span>
              </button>
              <button id="invert" class="btn invert-btn" aria-label="${escapeHtml(t("Invert colors","Инвертировать цвета","Інвертувати кольори"))}">
                <img class="ico" src="/icons/invert.svg" width="16" height="16" alt="" aria-hidden="true"/>
              </button>
              <button data-testid="reset" id="reset" class="btn reset-adv ${ctx.advancedOpen ? "" : "hidden"}" disabled>${escapeHtml(t("Reset","Сброс","Скинути"))}</button>
            </div>
          </div>

          <div class="adv-toggles">
            <div class="adv-opt old-only" id="optTwoStep">
              <div class="opt-head">
                <span class="opt-name">${escapeHtml(t("Smoother resize","Плавное уменьшение","Плавне зменшення"))}</span>
                ${helpHtml(
                  "Resizes in two steps so the 24×12 icon keeps cleaner pixels.",
                  "Уменьшает в два шага - меньше артефактов на 24×12.",
                  "Зменшує у два кроки - менше артефактів на 24×12."
                )}
              </div>
              <label class="toggle compact toggle-switch">
                <input id="twoStep" type="checkbox" checked />
                <span class="track"><span class="thumb"></span></span>
              </label>
            </div>

            <div class="adv-opt old-only" id="optBalanceColors">
              <div class="opt-head">
                <span class="opt-name">${escapeHtml(t("Balance colors","Баланс цветов","Баланс кольорів"))}</span>
                ${helpHtml(
                  "Keeps the icon from getting too dark or too pale after conversion.",
                  "Не даёт иконке стать слишком тёмной или слишком бледной после конвертации.",
                  "Не дає іконці стати надто темною або надто блідою після конвертації."
                )}
              </div>
              <label class="toggle compact toggle-switch">
                <input id="centerPalette" type="checkbox" checked />
                <span class="track"><span class="thumb"></span></span>
              </label>
            </div>

            <div class="adv-opt" id="optBetterMatch">
              <div class="opt-head">
                <span class="opt-name">${escapeHtml(t("Better color match","Точнее цвета","Точніші кольори"))}</span>
                ${helpHtml(
                  "Improves color matching for 256-color conversion (often looks cleaner on emblems).",
                  "Улучшает совпадение цветов при 256-цветной конвертации (часто выглядит чище на эмблемах).",
                  "Покращує співпадіння кольорів при 256-кольоровій конвертації (часто виглядає чистіше на емблемах)."
                )}
              </div>
              <label class="toggle compact toggle-switch">
                <input id="oklab" type="checkbox" checked />
                <span class="track"><span class="thumb"></span></span>
              </label>
            </div>

            <div class="adv-opt old-only" id="optSubtleNoise">
              <div class="opt-head">
                <span class="opt-name">${escapeHtml(t("Subtle noise","Лёгкий шум","Легкий шум"))}</span>
                ${helpHtml(
                  "Adds a tiny bit of noise to reduce visible patterns after smoothing.",
                  "Добавляет чуть-чуть шума, чтобы уменьшить заметные узоры после сглаживания.",
                  "Dодає трішки шуму, щоб зменшити помітні візерунки після згладжування."
                )}
              </div>
              <label class="toggle compact toggle-switch">
                <input id="noiseDither" type="checkbox" checked />
                <span class="track"><span class="thumb"></span></span>
              </label>
            </div>

            <div class="adv-opt old-only" id="optSharpenEdges">
              <div class="opt-head">
                <span class="opt-name">${escapeHtml(t("Sharpen edges","Чёткие границы","Чіткі межі"))}</span>
                ${helpHtml(
                  "Slightly sharpens edges so the crest outline stays crisp at 24×12.",
                  "Слегка подчёркивает границы - контур герба остаётся чётким на 24×12.",
                  "Трохи підкреслює межі - контур герба лишається чітким на 24×12."
                )}
              </div>
              <label class="toggle compact toggle-switch">
                <input id="edgeSharpen" type="checkbox" checked />
                <span class="track"><span class="thumb"></span></span>
              </label>
            </div>

            <!-- Editor (inline, Result-only) -->
            <div class="adv-opt editor-row" id="editorInline">
              <div class="editor-inline" role="group" aria-label="${escapeHtml(t("Editor"))}">
                <img class="ico editor-ico" src="/icons/image-editor.svg" width="16" height="16" alt="" aria-hidden="true"/>

                <div class="editor-inline-tools" role="toolbar" aria-label="${escapeHtml(t("Editor tools"))}">
                  <button data-testid="tool-picker" id="toolPicker" class="btn icon" aria-pressed="false" aria-label="${escapeHtml(t("Pick color","Пипетка","Піпетка"))}">
                    <img class="ico" src="/icons/color-picker.svg" width="16" height="16" alt="" aria-hidden="true"/>
                  </button>
                  <button data-testid="tool-pencil" id="toolPencil" class="btn icon active" aria-pressed="true" aria-label="${escapeHtml(t("Pencil","Карандаш","Олівець"))}">
                    <img class="ico" src="/icons/pencil.svg" width="16" height="16" alt="" aria-hidden="true"/>
                  </button>

                  <button data-testid="tool-grid" id="gridToggle" class="btn icon" aria-pressed="false" aria-label="${escapeHtml(t("Grid","Сетка","Сітка"))}">
                    <img class="ico" src="/icons/grid.svg" width="16" height="16" alt="" aria-hidden="true"/>
                  </button>

                  <button data-testid="undo" id="undo" class="btn icon" disabled aria-label="${escapeHtml(t("Undo","Undo","Undo"))}">
                    <img class="ico" src="/icons/undo-left.svg" width="16" height="16" alt="" aria-hidden="true"/>
                  </button>
                  <button data-testid="redo" id="redo" class="btn icon" disabled aria-label="${escapeHtml(t("Redo","Redo","Redo"))}">
                    <img class="ico" src="/icons/undo-right.svg" width="16" height="16" alt="" aria-hidden="true"/>
                  </button>
                </div>
                <div class="editor-inline-popular" aria-label="${escapeHtml(t("Popular colors"))}" id="editorPopularColors"></div>

                <div class="editor-inline-current" aria-label="${escapeHtml(t("Current color"))}">
                  <span id="editorColorSwatch" class="swatch" aria-hidden="true"></span>
                  <span id="editorColorLabel" class="muted">#000000</span>
                </div>
              </div>
            </div>

            <div class="adv-opt">
              <div class="opt-head">
                <span class="opt-name">${escapeHtml(t("Cleanup pixels","Очистка пикселей","Очищення пікселів"))}</span>
                ${helpHtml(
                  "Removes single stray pixels after conversion (good for tiny icons).",
                  "Убирает одиночные «лишние» пиксели после конвертации (полезно для маленьких иконок).",
                  "Прибирає поодинокі «зайві» пікселі після конвертації (корисно для маленьких іконок)."
                )}
              </div>
              <label class="toggle compact toggle-switch">
                <input id="cleanup" type="checkbox" checked />
                <span class="track"><span class="thumb"></span></span>
              </label>
            </div>
          </div>
        </div>

        <div class="grid">
          <div class="card">
            <div class="card-head">
              <h3 class="h3-with-ico"><img class="ico crop-ico" src="/icons/crop.svg" width="26" height="26" alt="${escapeHtml(t("Crop","Crop","Crop"))}"/> ${ctx.cropLabel}</h3>
              <label class="toggle compact">
                <span>${escapeHtml(t("Use crop"))}</span>
                <input data-testid="use-crop" id="useCrop" type="checkbox" checked />
                <span class="track"><span class="thumb"></span></span>
              </label>
            </div>
            <canvas data-testid="canvas-crop" id="crop" width="480" height="240"></canvas>
          </div>

          <div class="card">
            <h3>${escapeHtml(t("True size","True size","True size"))} ${ctx.trueW}×${ctx.trueH}</h3>
            <div class="true-wrap">
              <canvas data-testid="canvas-true" id="dstTrue" width="${ctx.trueW}" height="${ctx.trueH}"></canvas>
            </div>
          </div>

          <div class="card" id="debugCard24">
            <h3>${escapeHtml(t("Result"))} 24×12 (${escapeHtml(t("zoom"))})</h3>
            <div class="zoom-wrap" id="zoomWrap24">
              <canvas data-testid="canvas-result-24" id="dstZoom24" width="240" height="120"></canvas>
              <div class="zoom-cursor hidden" id="zoomCursor24" aria-hidden="true">
                <img class="ico" id="zoomCursorImg24" src="/icons/pencil.svg" width="16" height="16" alt="" aria-hidden="true"/>
              </div>
            </div>
          </div>

          <div class="card" id="debugCard16">
            <h3>${escapeHtml(t("Result"))} 16×12 (${escapeHtml(t("zoom"))})</h3>
            <div class="zoom-wrap" id="zoomWrap16">
              <canvas data-testid="canvas-result-16" id="dstZoom16" width="160" height="120"></canvas>
              <div class="zoom-cursor hidden" id="zoomCursor16" aria-hidden="true">
                <img class="ico" id="zoomCursorImg16" src="/icons/pencil.svg" width="16" height="16" alt="" aria-hidden="true"/>
              </div>
            </div>
          </div>

          <div class="card full" id="previewCard">
            <div class="preview-head">
              <h3>${escapeHtml(t("Game preview"))}</h3>
              <div class="muted hidden">Template: <b>${ctx.templateName}</b> (2560×1440, UI=1280×720)</div>
            </div>
            <div class="preview-wrap">
              <canvas data-testid="canvas-preview" id="preview"></canvas>
            </div>
          </div>
        </div>

        <div data-testid="reset-modal" id="confirmModal" class="modal hidden" role="dialog" aria-modal="true">
          <div class="modal-card">
            <h3>${escapeHtml(t("Reset advanced settings?"))}</h3>
            <p class="muted">${escapeHtml(t("This will restore default values for the current preset."))}</p>
            <div class="modal-actions">
              <button data-testid="reset-cancel" id="confirmNo" class="btn">${escapeHtml(t("Cancel"))}</button>
              <button data-testid="reset-confirm" id="confirmYes" class="btn primary">${escapeHtml(t("Reset"))}</button>
            </div>
          </div>
        </div>
      </section>
        <section class="page tool-seo">
          <article class="md">
            <div class="seo-block">
              <h1 class="seo-title">${escapeHtml(t(
                "Lineage 2 crest / emblem / icon maker (BMP 256)",
                "Lineage 2: эмблема / значок / иконка (BMP 256)",
                "Lineage 2: емблема / значок / іконка (BMP 256)"
              ))}</h1>

              <p class="muted">
                ${escapeHtml(t(
                  "Create clan crests and alliance emblems/icons directly in your browser. No install, no registration.",
                  "Создавай клановые эмблемы и альянсовые значки/иконки прямо в браузере. Без установки и регистрации.",
                  "Створюй кланові емблеми та альянсові значки/іконки прямо в браузері. Без встановлення та реєстрації."
                ))}
              </p>

              <h2>${escapeHtml(t("Sizes & requirements", "Размеры и требования", "Розміри та вимоги"))}</h2>
              <ul>
                <li><strong>${escapeHtml(t("Clan crest", "Клан (crest)", "Клан (crest)"))}:</strong> 16×12 BMP (${escapeHtml(t("8‑bit / 256 colors"))}) - ${escapeHtml(t("upload in-game", "загрузка в игре", "завантаження в грі"))}</li>
                <li><strong>${escapeHtml(t("Alliance emblem", "Альянс (emblem)", "Альянс (emblem)"))}:</strong> 8×12 BMP (${escapeHtml(t("8‑bit / 256 colors"))}) - ${escapeHtml(t("upload in-game", "загрузка в игре", "завантаження в грі"))}</li>
                <li><strong>${escapeHtml(t("24×12 layout", "Разметка 24×12", "Розмітка 24×12"))}:</strong> ${escapeHtml(t(
                  "design clan+alliance together and download 3 BMPs (24×12 preview + 16×12 + 8×12)",
                  "делайте клан+альянс вместе и скачивайте 3 BMP (превью 24×12 + 16×12 + 8×12)",
                  "робіть клан+альянс разом і завантажуйте 3 BMP (превʼю 24×12 + 16×12 + 8×12)"
                ))}</li>
              </ul>

              <h2>${escapeHtml(t("FAQ", "FAQ", "FAQ"))}</h2>

              <h3>${escapeHtml(t("Why does crop matter so much?", "Почему кроп решает всё?", "Чому кроп вирішує все?"))}</h3>
              <p class="muted">${escapeHtml(t(
                "Because the final icon is tiny (16×12 / 8×12). A small shift changes readability a lot.",
                "Потому что итоговые иконки крошечные (16×12 / 8×12). Сдвиг на пару пикселей сильно меняет читаемость.",
                "Бо підсумкові іконки крихітні (16×12 / 8×12). Зсув на кілька пікселів сильно змінює читабельність."
              ))}</p>

              <h3>${escapeHtml(t("What format do Lineage 2 servers usually need?", "Какой формат обычно нужен на серверах Lineage 2?", "Який формат зазвичай потрібен на серверах Lineage 2?"))}</h3>
              <p class="muted">${escapeHtml(t(
                "Most servers accept BMP 8‑bit (256 colors). In Lineage 2 you upload 16×12 (clan) and 8×12 (alliance) separately; use 24×12 layout mode to export both in one click.",
                "В большинстве случаев подходит BMP 8‑bit (256 цветов). В Lineage 2 загружается отдельно 16×12 (клан) и 8×12 (альянс); режим 24×12 - это разметка, он выгружает оба файла одним кликом.",
                "У більшості випадків підходить BMP 8‑bit (256 кольорів). У Lineage 2 завантажується окремо 16×12 (клан) та 8×12 (альянс); режим 24×12 - це розмітка, він вивантажує обидва файли одним кліком."
              ))}</p>
              <div class="spoiler-links">
                <a class="linkbtn" href="/${ctx.currentLang}/guide">${escapeHtml(t("Guide (tips + requirements)", "Гайд (советы + требования)", "Гайд (поради + вимоги)"))}</a>
                <a class="linkbtn" href="/${ctx.currentLang}/icons">${escapeHtml(t("Gallery", "Галерея", "Галерея"))}</a>
              </div>
            </div>
          </article>
        </section>

  `;
}
