sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/BusyIndicator"
], function (Controller, JSONModel, MessageToast, BusyIndicator) {
    "use strict";

    return Controller.extend("wth.weatherforecast.controller.Main", {
        onInit: function () {
            var oModel = new JSONModel({
                current: { city: "Raigarh", temp: "--", emoji: "☀️", condition: "CLEAR", visibility: "0", humidity: "0", uvIndex: "N/A" },
                forecast: []
            });
            this.getView().setModel(oModel, "weatherModel");
            this._loadCityWeather("Raigarh");
        },

        onGetWeather: function () {
            var sCity = this.byId("cityInput").getValue();
            if (sCity) this._loadCityWeather(sCity);
            else MessageToast.show("Please enter a city name");
        },

        _loadCityWeather: function (sCity) {
            var that = this;
            var sKey = "a187a56de525ef3655614182134f92d5";
            BusyIndicator.show(0);

            var sCurr = "https://api.openweathermap.org/data/2.5/weather?q=" + encodeURIComponent(sCity) + "&units=metric&appid=" + sKey;
            var sFore = "https://api.openweathermap.org/data/2.5/forecast?q=" + encodeURIComponent(sCity) + "&units=metric&appid=" + sKey;

            Promise.all([fetch(sCurr), fetch(sFore)])
                .then(res => Promise.all([res[0].json(), res[1].json()]))
                .then(data => {
                    BusyIndicator.hide();
                    if (data[0].cod != 200) {
                        MessageToast.show("City not found");
                        return;
                    }

                    var aForecast = data[1].list.filter(i => i.dt_txt.includes("12:00:00")).map(i => ({
                        day: new Date(i.dt * 1000).toLocaleDateString("en-US", { weekday: "short" }),
                        emoji: that._getWeatherEmoji(i.weather[0].main),
                        high: Math.round(i.main.temp)
                    }));

                    that.getView().getModel("weatherModel").setData({
                        current: {
                            city: data[0].name,
                            temp: Math.round(data[0].main.temp),
                            condition: data[0].weather[0].main.toUpperCase(),
                            emoji: that._getWeatherEmoji(data[0].weather[0].main),
                            visibility: data[0].visibility ? Math.round(data[0].visibility / 1000) : "0",
                            humidity: data[0].main.humidity,
                            uvIndex: "N/A"
                        },
                        forecast: aForecast
                    });
                })
                .catch(() => {
                    BusyIndicator.hide();
                    MessageToast.show("Network Error");
                });
        },

        _getWeatherEmoji: function (sCond) {
            var m = { "Clear": "☀️", "Clouds": "☁️", "Rain": "🌧️", "Drizzle": "🌦️", "Thunderstorm": "⛈️", "Snow": "❄️", "Haze": "🌫️", "Mist": "🌫️" };
            return m[sCond] || "🌤️";
        }
    });
});