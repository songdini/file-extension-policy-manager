(function (window, $) {
  const BASE_URL = "/api/extensions";

  function request(options) {
    return $.ajax(
      $.extend(
        {
          dataType: "json"
        },
        options
      )
    );
  }

  function fetchExtensions() {
    return request({
      url: BASE_URL,
      method: "GET"
    });
  }

  function updateFixedExtension(extension, blocked) {
    return request({
      url: `${BASE_URL}/fixed/${encodeURIComponent(extension)}`,
      method: "PATCH",
      contentType: "application/json; charset=UTF-8",
      data: JSON.stringify({ blocked: blocked })
    });
  }

  function createCustomExtension(extension) {
    return request({
      url: `${BASE_URL}/custom`,
      method: "POST",
      contentType: "application/json; charset=UTF-8",
      data: JSON.stringify({ extension: extension })
    });
  }

  function deleteCustomExtension(id) {
    return request({
      url: `${BASE_URL}/custom/${encodeURIComponent(id)}`,
      method: "DELETE"
    });
  }

  function getErrorMessage(jqXHR, fallbackMessage) {
    if (jqXHR && jqXHR.responseJSON) {
      const response = jqXHR.responseJSON;

      if (Array.isArray(response.error && response.error.details) && response.error.details.length > 0) {
        return response.error.details[0];
      }

      if (response.message) {
        return response.message;
      }
    }

    if (jqXHR && jqXHR.status === 0) {
      return "서버에 연결할 수 없습니다.";
    }

    return fallbackMessage;
  }

  window.ExtensionPolicyApi = {
    fetchExtensions: fetchExtensions,
    updateFixedExtension: updateFixedExtension,
    createCustomExtension: createCustomExtension,
    deleteCustomExtension: deleteCustomExtension,
    getErrorMessage: getErrorMessage
  };
})(window, window.jQuery);
