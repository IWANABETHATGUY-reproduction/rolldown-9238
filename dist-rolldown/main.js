//#region src/child.js
var Child = class extends Base {};
function getChildName() {
	return "Child";
}
//#endregion
//#region src/base.js
var Base = class {
	describe() {
		return getChildName();
	}
};
//#endregion
//#region src/main.js
console.log(new Child() instanceof Base);
//#endregion
