/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["wth/weatherforecast/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
