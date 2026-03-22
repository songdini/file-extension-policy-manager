(function (window, $) {
  const api = window.ExtensionPolicyApi;
  const ui = window.ExtensionPolicyUI.createRenderer();
  const state = {
    fixedExtensions: [],
    customExtensions: [],
    maxCustomExtensionCount: 200,
    maxExtensionLength: 20
  };

  function normalizeExtensionInput(value) {
    return String(value || "")
      .replace(/\s+/g, "")
      .toLowerCase()
      .replace(/^\.+/, "");
  }

  function hasDuplicateExtension(extension) {
    const existsInFixed = state.fixedExtensions.some((item) => item.extension === extension);
    const existsInCustom = state.customExtensions.some((item) => item.extension === extension);

    return {
      existsInFixed: existsInFixed,
      existsInCustom: existsInCustom
    };
  }

  function validateCustomExtension(rawValue) {
    const normalizedExtension = normalizeExtensionInput(rawValue);

    if (!normalizedExtension) {
      return {
        isValid: false,
        normalizedExtension: normalizedExtension,
        message: "확장자를 입력해 주세요."
      };
    }

    if (normalizedExtension.length > state.maxExtensionLength) {
      return {
        isValid: false,
        normalizedExtension: normalizedExtension,
        message: `확장자는 최대 ${state.maxExtensionLength}자까지 입력할 수 있습니다.`
      };
    }

    if (!/^[a-z0-9]+$/.test(normalizedExtension)) {
      return {
        isValid: false,
        normalizedExtension: normalizedExtension,
        message: "커스텀 확장자는 영문과 숫자만 사용할 수 있습니다."
      };
    }

    const duplicateStatus = hasDuplicateExtension(normalizedExtension);

    if (duplicateStatus.existsInFixed) {
      return {
        isValid: false,
        normalizedExtension: normalizedExtension,
        message: "고정 확장자와 중복되는 값은 등록할 수 없습니다."
      };
    }

    if (duplicateStatus.existsInCustom) {
      return {
        isValid: false,
        normalizedExtension: normalizedExtension,
        message: "이미 등록된 커스텀 확장자입니다."
      };
    }

    if (state.customExtensions.length >= state.maxCustomExtensionCount) {
      return {
        isValid: false,
        normalizedExtension: normalizedExtension,
        message: `커스텀 확장자는 최대 ${state.maxCustomExtensionCount}개까지 등록할 수 있습니다.`
      };
    }

    return {
      isValid: true,
      normalizedExtension: normalizedExtension
    };
  }

  function applyExtensionsPayload(data) {
    state.fixedExtensions = Array.isArray(data.fixedExtensions) ? data.fixedExtensions : [];
    state.customExtensions = Array.isArray(data.customExtensions) ? data.customExtensions : [];
    state.maxCustomExtensionCount = Number(data.maxCustomExtensionCount) || 200;
    state.maxExtensionLength = Number(data.maxExtensionLength) || 20;

    render();
  }

  function render() {
    ui.renderFixedExtensions(state.fixedExtensions);
    ui.renderCustomExtensions(state.customExtensions);
    ui.updateCustomCount(state.customExtensions.length, state.maxCustomExtensionCount);
  }

  function replaceFixedExtension(updatedItem) {
    state.fixedExtensions = state.fixedExtensions.map((item) => {
      if (item.extension === updatedItem.extension) {
        return updatedItem;
      }

      return item;
    });
  }

  function prependCustomExtension(newItem) {
    state.customExtensions = [newItem].concat(state.customExtensions);
  }

  function removeCustomExtension(id) {
    state.customExtensions = state.customExtensions.filter((item) => Number(item.id) !== Number(id));
  }

  function loadExtensions() {
    ui.setPageLoading(true);

    api
      .fetchExtensions()
      .done(function (response) {
        applyExtensionsPayload(response.data || {});
      })
      .fail(function (jqXHR) {
        ui.showMessage("error", api.getErrorMessage(jqXHR, "정책 정보를 불러오지 못했습니다."));
        render();
      })
      .always(function () {
        ui.setPageLoading(false);
      });
  }

  function handleFixedExtensionChange(event) {
    const $checkbox = $(event.currentTarget);
    const extension = String($checkbox.data("extension"));
    const blocked = $checkbox.is(":checked");

    ui.setFixedToggleBusy(extension, true);
    ui.setFixedToggleState(extension, blocked);

    api
      .updateFixedExtension(extension, blocked)
      .done(function (response) {
        replaceFixedExtension(response.data);
        render();
        ui.showMessage("success", `.${extension} 설정이 저장되었습니다.`);
      })
      .fail(function (jqXHR) {
        ui.setFixedToggleBusy(extension, false);
        ui.setFixedToggleState(extension, !blocked);
        ui.showMessage("error", api.getErrorMessage(jqXHR, "고정 확장자 설정 저장에 실패했습니다."));
      });
  }

  function handleCustomExtensionSubmit(event) {
    event.preventDefault();

    const rawValue = ui.getCustomInputValue();
    const validation = validateCustomExtension(rawValue);

    ui.setCustomInputValue(validation.normalizedExtension);

    if (!validation.isValid) {
      ui.showMessage("error", validation.message);
      return;
    }

    ui.setCustomFormLoading(true);

    api
      .createCustomExtension(validation.normalizedExtension)
      .done(function (response) {
        prependCustomExtension(response.data);
        render();
        ui.resetCustomInput();
        ui.showMessage("success", `.${response.data.extension} 확장자가 추가되었습니다.`);
      })
      .fail(function (jqXHR) {
        ui.showMessage("error", api.getErrorMessage(jqXHR, "커스텀 확장자 추가에 실패했습니다."));
      })
      .always(function () {
        ui.setCustomFormLoading(false);
      });
  }

  function handleCustomInputChange() {
    const normalizedValue = normalizeExtensionInput(ui.getCustomInputValue());
    ui.setCustomInputValue(normalizedValue);
  }

  function handleCustomExtensionDelete(event) {
    const $button = $(event.currentTarget);
    const id = Number($button.data("id"));

    if (!Number.isInteger(id) || id <= 0) {
      ui.showMessage("error", "삭제할 커스텀 확장자 정보가 올바르지 않습니다.");
      return;
    }

    ui.setDeleteButtonLoading(id, true);

    api
      .deleteCustomExtension(id)
      .done(function (response) {
        removeCustomExtension(id);
        render();
        ui.showMessage("success", `.${response.data.extension} 확장자가 삭제되었습니다.`);
      })
      .fail(function (jqXHR) {
        ui.setDeleteButtonLoading(id, false);
        ui.showMessage("error", api.getErrorMessage(jqXHR, "커스텀 확장자 삭제에 실패했습니다."));
      });
  }

  function bindEvents() {
    $(document).on("change", '[data-role="fixed-checkbox"]', handleFixedExtensionChange);
    $(document).on("submit", "#custom-extension-form", handleCustomExtensionSubmit);
    $(document).on("input", "#custom-extension-input", handleCustomInputChange);
    $(document).on("click", '[data-role="delete-custom-button"]', handleCustomExtensionDelete);
  }

  $(function () {
    bindEvents();
    loadExtensions();
  });
})(window, window.jQuery);
