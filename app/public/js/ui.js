(function (window, $) {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function createRenderer() {
    const $statusMessage = $("#status-message");
    const $pageLoading = $("#page-loading");
    const $pageContent = $("#page-content");
    const $fixedExtensionList = $("#fixed-extension-list");
    const $customCount = $("#custom-count");
    const $customExtensionList = $("#custom-extension-list");
    const $customInput = $("#custom-extension-input");
    const $customSubmit = $("#custom-extension-submit");
    let messageTimer = null;

    function setPageLoading(isLoading) {
      $pageLoading.toggleClass("is-hidden", !isLoading);
      $pageContent.toggleClass("is-loading", isLoading);
    }

    function renderFixedExtensions(fixedExtensions) {
      if (!Array.isArray(fixedExtensions) || fixedExtensions.length === 0) {
        $fixedExtensionList.html(
          '<div class="empty-state">표시할 고정 확장자 정보가 없습니다.</div>'
        );
        return;
      }

      const html = fixedExtensions
        .map((item) => {
          const extension = escapeHtml(item.extension);
          const checked = Boolean(item.blocked);

          return `
            <label class="extension-toggle ${checked ? "is-checked" : ""}" data-extension="${extension}">
              <input
                class="extension-toggle__input"
                type="checkbox"
                data-role="fixed-checkbox"
                data-extension="${extension}"
                aria-label=".${extension} 차단 여부"
                ${checked ? "checked" : ""}
              />
              <span class="extension-toggle__indicator" aria-hidden="true"></span>
              <span class="extension-toggle__label">.${extension}</span>
            </label>
          `;
        })
        .join("");

      $fixedExtensionList.html(html);
    }

    function renderCustomExtensions(customExtensions) {
      if (!Array.isArray(customExtensions) || customExtensions.length === 0) {
        $customExtensionList.html(
          '<li class="empty-state">등록된 커스텀 확장자가 없습니다.</li>'
        );
        return;
      }

      const html = customExtensions
        .map((item) => {
          const extension = escapeHtml(item.extension);
          const id = Number(item.id);

          return `
            <li class="tag">
              <span class="tag__text">.${extension}</span>
              <button
                class="tag__delete"
                type="button"
                data-role="delete-custom-button"
                data-id="${id}"
                aria-label=".${extension} 삭제"
                title="삭제"
              >
                X
              </button>
            </li>
          `;
        })
        .join("");

      $customExtensionList.html(html);
    }

    function updateCustomCount(count, maxCount) {
      $customCount.text(`현재 ${count}/${maxCount}`);
    }

    function showMessage(type, message) {
      window.clearTimeout(messageTimer);

      $statusMessage
        .removeClass("is-success is-error")
        .addClass(type === "success" ? "is-success" : "is-error")
        .text(message)
        .prop("hidden", false);

      messageTimer = window.setTimeout(() => {
        hideMessage();
      }, 4500);
    }

    function hideMessage() {
      $statusMessage.prop("hidden", true).text("").removeClass("is-success is-error");
    }

    function getCustomInputValue() {
      return $customInput.val();
    }

    function setCustomInputValue(value) {
      $customInput.val(value);
    }

    function resetCustomInput() {
      $customInput.val("").trigger("focus");
    }

    function setCustomFormLoading(isLoading) {
      $customInput.prop("disabled", isLoading);
      $customSubmit.prop("disabled", isLoading);
    }

    function setFixedToggleBusy(extension, isBusy) {
      const $checkbox = $fixedExtensionList.find(
        `[data-role="fixed-checkbox"][data-extension="${extension}"]`
      );
      const $label = $checkbox.closest(".extension-toggle");

      $checkbox.prop("disabled", isBusy);
      $label.toggleClass("is-busy", isBusy);
    }

    function setFixedToggleState(extension, blocked) {
      const $checkbox = $fixedExtensionList.find(
        `[data-role="fixed-checkbox"][data-extension="${extension}"]`
      );
      const $label = $checkbox.closest(".extension-toggle");

      $checkbox.prop("checked", blocked);
      $label.toggleClass("is-checked", blocked);
    }

    function setDeleteButtonLoading(id, isLoading) {
      $customExtensionList
        .find(`[data-role="delete-custom-button"][data-id="${id}"]`)
        .prop("disabled", isLoading);
    }

    return {
      setPageLoading: setPageLoading,
      renderFixedExtensions: renderFixedExtensions,
      renderCustomExtensions: renderCustomExtensions,
      updateCustomCount: updateCustomCount,
      showMessage: showMessage,
      hideMessage: hideMessage,
      getCustomInputValue: getCustomInputValue,
      setCustomInputValue: setCustomInputValue,
      resetCustomInput: resetCustomInput,
      setCustomFormLoading: setCustomFormLoading,
      setFixedToggleBusy: setFixedToggleBusy,
      setFixedToggleState: setFixedToggleState,
      setDeleteButtonLoading: setDeleteButtonLoading
    };
  }

  window.ExtensionPolicyUI = {
    createRenderer: createRenderer
  };
})(window, window.jQuery);
