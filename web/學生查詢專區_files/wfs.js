var WFCIP='font.ntut.edu.tw';
var WFCScript;
AjaxGaijis=function(){};
ajaxGaijis=function(){};
function DynaTransferred(){
		var url='//'+WFCIP+'/gws/lib/js/gws.require.js';
		function LoadFile(fn, id, transferred){
				var f=document.createElement('script')
				f.setAttribute('type','text/javascript')
				f.setAttribute('src', fn)
				f.setAttribute('id', id)
				f.setAttribute('charset', 'UTF-8')
				f.setAttribute('data-transferred', transferred)
				document.getElementsByTagName('head')[0].appendChild(f)
		}
		if(window.onload) old_onload=window.onload;
		else old_onload=function(){};
		window.onload=function(){
			old_onload();
			LoadFile(url, 'dynaGWS_require', 1)
		}
}
DynaTransferred();
