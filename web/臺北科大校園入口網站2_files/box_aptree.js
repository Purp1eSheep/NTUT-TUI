function apListShow(){
	var cover = document.getElementById("mainContainerCover");
	if(cover.style.visibility == "hidden"){
		cover.style.top = cover.parentNode.scrollTop;
		cover.style.visibility = "visible";
	}else{
		cover.style.top = "0";
		cover.style.visibility = "hidden";
	}
}
function apHistorySwitch(dom){
	var ul = document.getElementById("ulHistory");
	if(ul.style.display == "none"){
		ul.style.display = "";
		dom.style.transform = 'rotate(0deg)';
	}else{
		ul.style.display = "none";
		dom.style.transform = 'rotate(180deg)';
	}
}
function apBookmarkSwitch(dom){
	var ul = document.getElementById("ulBookmark");
	if(ul.style.display == "none"){
		ul.style.display = "";
		dom.style.transform = 'rotate(0deg)';
	}else{
		ul.style.display = "none";
		dom.style.transform = 'rotate(180deg)';
	}
}
function apPopupMine(){
	dijit.byId("apPopup").set("href", "apPopupMine.do");
}
function apPopupMineRefresh(){
	dijit.byId("apPopup").refresh();
}
function apPopupFull(){
	dijit.byId("apPopup").set("href", "apPopupFull.do");
}
function apPopupSwap(dom){
	var targetNode = dom.parentElement.nextElementSibling.nextElementSibling;
	dijit.byId(targetNode.children[1].id).set("href", "apPopupFull.do?mode=" + dom.value + (dom.name == "listMode" ? "&init=" : ""));
}
function apPopupSub(dn){
	var img = document.getElementById("imgSub_" + dn);
	var folderSub = document.getElementById("folderSub_" + dn);
	if(img.style.transform == 'rotate(0deg)'){
		img.style.transform = 'rotate(180deg)';
		folderSub.style.display = "none";
	}else{
		img.style.transform = 'rotate(0deg)';
		if(folderSub.style.display == "none"){
			dijit.byId("folderSub_" + dn).refresh();
		}else{
			dijit.byId("folderSub_" + dn).set("href", "apPopupFull.do?apDn=" + encodeURIComponent(dn));
		}
		folderSub.style.display = "";
	}
}
function apPopupNext(dn){
	var img = document.getElementById("imgNext_" + dn);
	var folderNext = document.getElementById("folderNext_" + dn);
	if(img.style.transform == 'rotate(0deg)'){
		img.style.transform = 'rotate(180deg)';
		folderNext.style.display = "none";
	}else{
		img.style.transform = 'rotate(0deg)';
		if(folderNext.style.display == "none"){
			dijit.byId("folderNext_" + dn).refresh();
		}else{
			dijit.byId("folderNext_" + dn).set("onDownloadEnd", function(){apBookmarkInfo(document.getElementById("folderNext_" + dn).querySelectorAll('div.apIconStarEmpty'));});
			dijit.byId("folderNext_" + dn).set("href", "apPopupFull.do?init=&apDn=" + encodeURIComponent(dn));
		}
		folderNext.style.display = "";
	}
}
function apPopupSearch(dom){
	var keyword = dom.children[0].children[0].value;
	dom.nextElementSibling.children[1].style.display = "none";
	dijit.byId(dom.nextElementSibling.children[0].id).set("href", "apPopupFull.do?kw="+encodeURIComponent(keyword) + (dom.id != "" ? "&init=" : ""));
}
function apSearchUndo(init){
	var searchForm = init == "" ? document.querySelector("form.apSearchForm") : document.getElementById("apSearchForm");
	var result = searchForm.nextElementSibling;
	result.children[1].style.display = "";
	dijit.byId(result.children[0].id).destroyDescendants();
	searchForm.children[0].children[0].value = "";
}
function apPopupInit(){
	dojoAjaxHref("apPopupInit.do");
}
function apStyleSwitch(style){
	if(style == "Cube"){
		const items = document.querySelectorAll("div.apLineItem");
		Array.prototype.slice.call(items).forEach(function(item){
			item.className = "apCubeItem";
		});
	}else{
		const items = document.querySelectorAll("div.apCubeItem");
		Array.prototype.slice.call(items).forEach(function(item){
			item.className = "apLineItem";
		});
	}
	dojo.xhrPost({
		url: "apStyleSave.do",
		content: {style: style},
		handleAs: "json",
		load : function(response, ioArgs){
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
		}
	});
}
function apBookmarkSave(apOu, dom){
	var exist = dom.hasChildNodes();
	if(!exist || (exist && confirm("確定移除此系統？"))){
		dojo.xhrPost({
			url : "aptree6CutSet.do",
			content: {apOu: apOu, cut: exist},
			load: function(response, ioArgs){
				if(response == "SUCCESS"){
					if(exist){
						dom.removeChild(dom.firstChild);
					}else{
						var img = document.createElement('img');
						img.setAttribute("id", "img_" + apOu);
						img.src = "images/star_stuff.png";
						img.style.width = "24px";
						img.style.margin = "auto";
						dom.appendChild(img);
					}
					if(document.getElementById("imgApSortMgr") == null || document.getElementById("imgApSortMgr").src.indexOf("ap_gear.png") > 0){
						dijit.byId("apInitMine").refresh();
					}else{
						dijit.byId("apSortZone").refresh();
					}
				}else if(response.indexOf("FULL:") == 0){
					var arr = response.split(":");
					alert("很抱歉。常用系統最多只能設定「"+arr[1]+"」個。");
				}else{
					alert("系統發生錯誤，請洽系統管理者。");
				}
			}
		});
	}
}
//===逐層展開應用系統===
function aptree6List(apDn){
	dojoAjaxHref("aptree6List.do?apDn="+apDn);
}
//===設定常用系統首頁===
function aptree6CutIndex(){
	dojoAjaxHref("aptree6CutIndex.do");
}
//===設定常用系統點選===
function aptree6CutSet(apOu, cut){
	var urlindexNow = document.getElementById("urlindexNow").value;
	var act = "加入";
	if(cut == "TRUE")
		act = "移除";
	if(confirm("確定"+act+"此系統？")){
		dojo.xhrPost({
			url : "aptree6CutSet.do",
			content: {apOu:apOu,cut:cut, urlindex:urlindexNow},
			load : function(response, ioArgs){
				if(response=="SUCCESS"){
					dijit.byId("floatingBoxParentContainer").refresh();
				}else if(response.indexOf("FULL:")==0){
					var arr = response.split(":");
					alert("很抱歉。常用系統最多只能設定「"+arr[1]+"」個。");
				}else{
					alert("系統發生錯誤，請洽系統管理者。");
				}
			}
		});
	}
}
function aptreeMain(){
	dojoAjaxHref("aptreeMain.do");
}
//====設定個人捷徑====
function aptreePersonal(){
	dojoAjaxHref("aptreePersonal.do");
}
function aptreePersonalNext(eipId, dn, ou){
	dojo.xhrPost({ 
		url: "aptreePersonal.do",
		content: {dn: dn},
		load: function(response, ioArgs) {
			document.getElementById("apImg-"+ou).src = "template/"+eipId+"/arrow_down.gif"
			document.getElementById("div"+ou).innerHTML = response;
			document.getElementById("tr"+ou).style.display = "";
		}
	});
}
function apPersonalSave(){
	dojo.xhrPost({ 
		url: "apPersonalSave.do",
		form: "apPersonalForm",
		load: function(response, ioArgs) {
			alert(response);
		}
	});
}
function selectAllCheckbox(){
	var item = document.getElementsByName("showCb");
	if(document.getElementById("selectAllCb").checked == true){
		for(var i=0; i<item.length; i++){
			item[i].checked = true;
		}
	}else{
		for(var i=0; i<item.length; i++){
			item[i].checked = false;
		}
	}
}
function aptreeBoxMore(){
	dijit.byId("div_aptreeContent").set("href", "aptreeBox.do?box=more");
}
//=======展開aptree============
function aptreeNext(ap_ou,ap_dn,eip_id){
	var theApImg = document.getElementById("apImg-"+ap_ou);
	if(document.getElementById("ap-"+ap_ou).style.display == "none"){ //======若資料夾下無資料，則「顯示」下一層資料==========
		dojo.xhrPost({ 
			url: "aptreeNext.do",
			content: {apOu: ap_ou, apDn: ap_dn},
			load: function(response, ioArgs) {
				document.getElementById("ap-"+ap_ou).innerHTML = response;
				document.getElementById("ap-"+ap_ou).style.display = "";
				if(theApImg != null)
					theApImg.src = "template/"+eip_id+"/arrow_down.gif";
			}
		});
	}else{ //======若資料夾下有資料，則「清空」資料==========
		if(theApImg != null)
			theApImg.src = "template/"+eip_id+"/arrow_right.gif";
		document.getElementById("ap-"+ap_ou).style.display = "none";
		document.getElementById("ap-"+ap_ou).innerHTML = "";
	}
}
function aptreeNextPop(ap_ou, ap_dn, ap){
	popupForm("aptreeNext.do?apOu="+ap_ou+"&apDn="+encodeURIComponent(ap_dn), ap, 320, mousex, mousey-20, 1);
}
function apHideShow(ap_ou, eip_id){
	var theApImg = document.getElementById("apImg-"+ap_ou);
	if(document.getElementById("ap-"+ap_ou).style.display == "none"){ //======若資料夾下無資料，則「顯示」下一層資料==========
		theApImg.src = "template/"+eip_id+"/arrow_down.gif";
		document.getElementById("ap-"+ap_ou).style.display = "";
	}else{ //======若資料夾下有資料，則「清空」資料==========
		theApImg.src = "template/"+eip_id+"/arrow_right.gif";
		document.getElementById("ap-"+ap_ou).style.display = "none";
	}
}
function ssoIdToNull(){
	//alert(1);
	document.getElementById("ssoIdChk").value = "";
}
function aptreeLink(ap_url,ap_sso,ap_ou){
	if(ap_url.indexOf("http")==0){
		window.open(ap_url,"","menubar=yes,toolbar=yes,location=no,resizable=yes,scrollbars=yes,top=0,left=0,width="+(window.screen.availWidth-5)+",height="+window.screen.availHeight);
	}else{
		var myDate=new Date();
		if(ap_url.indexOf("?")>=0)
			ap_url+="&eipdate="+myDate.getTime();
		else
			ap_url+="?eipdate="+myDate.getTime();

		var apWin = null;
		apWin=window.open(ap_url,'apWin',"menubar=yes,toolbar=yes,location=no,resizable=yes,scrollbars=yes,top=0,left=0,width="+(window.screen.availWidth-5)+",height="+window.screen.availHeight);
		apWin.focus();
	}
}
function showSsoIndex(){
	if(request_aptree.readyState == 4){
		if(request_aptree.status == 200){
			var response = request_aptree.responseText;
			var param = response.split("***");
			if(param[1] == "0"){ //===顯示第一次登入表單====
				eipDialogPopup("ssoParamMdyForm.do?formType=1&apOu="+param[2], "第一次登入");
			}else{ //===已登入過，可直接SSO====
				var aptreeSsoContent = document.getElementById("divAptreeSso");
				aptreeSsoContent.innerHTML = param[2];
			}
			
		}else{
			showErrorMsg("ssoIndex.do", request_aptree.status);
		}
	}
}
//=====SSO 確定送出========
function sendSso(){
	var bPass = true;
	var theForm = document.getElementById("ssoForm");
	for(i=0;i<theForm.elements.length;i++){
		if((theForm.elements[i].type == "text" || theForm.elements[i].type == "password") && theForm.elements[i].value == ""){
			alert("參數不能空白！");
			theForm.elements[i].focus();
			bPass = false;
			break;
		}
	}
	if(bPass){ //====紀錄參數======
		ssoParamSave();
	}
}
//====點選修改參數======
function ssoParamMdyForm(ap_ou){
	offcanvasHide();	//offcanvas不關掉dialog會有問題
	eipDialogPopup("ssoParamMdyForm.do?formType=2&apOu="+ap_ou, "修改參數");
}
function ssoParamSave(){
	var theForm = document.getElementById("ssoForm");
	var param = "";
	var theParamName = document.getElementsByName("paramName");
	var isClear = true;
	for(var i=0;i<theParamName.length;i++){
		if(theForm.elements[i].value.indexOf(",")>=0){
			theForm.elements[i].value = ssoParamReplace(theForm.elements[i].value);
		}
		if(theForm.elements[i].value != "")
			isClear = false;
		
		if(i == 0)
			param = theParamName[i].value+"="+theForm.elements[i].value;
		else
			param += ","+theParamName[i].value+"="+theForm.elements[i].value;
	}
	if(isClear){
		if(confirm("您未填入任何參數值，是否要清空參數值？")){
			dojo.xhrPost({ 
				url: "ssoParamClear.do",
				content: {apOu: document.getElementById("apOu").value},
				load: function(response, ioArgs) {
					alert("參數已清空。");
					eipDialogClose();
				}
			});
		}
	}else{
		dojo.xhrPost({ 
			url: "ssoParamSave.do",
			content: {apOu: document.getElementById("apOu").value, ssoParam: param},
			load: function(response, ioArgs) {
				var theApOu = document.getElementById("apOu").value;
				var ssoUrl = document.getElementById("ap-"+theApOu).href + "";
				if(ssoUrl.indexOf("javascript:") == 0){
					alert("資料已存進系統，請重新點選系統連結，即可直接進入系統。");
					//alert(1);
					//eval(ssoUrl);
				}else{
					alert("資料已存進系統，下次點選時不必再輸入，可直接進入系統。");
					//alert(2);
					//var winSso = window.open(ssoUrl,"winSso","");
					//ssoIdToNull();
					//winSso.focus();
				}
				eipDialogClose();
			}
		});
	}
}
function ssoParamReplace(param){
	param = param.replace(",","$@$COMMAN");
	if(param.indexOf(",")>=0){
		return ssoParamReplace(param);
	}else{
		return param;
	}
}
function ssoLogAdd(apOu,apDesc){
	dojo.xhrPost({ 
		url: "ssoLogAdd.do?apOu="+encodeURIComponent(apOu)+"&apDesc="+encodeURIComponent(apDesc),
		load: function(response, ioArgs) {
			if(document.getElementById("apPopup")){
				dijit.byId("apPopup").refresh();
			}
		}
	});
}
function getMouse(){
	document.getElementById("popLeft").value = mousex;
	document.getElementById("popTop").value = mousey-190;
}
//=========================新版應用系統用===========================
function apListShowEip5(){
	let cover = document.getElementById("mainApList");
	let backdrop = document.getElementById("mainApListBackdrop");
	if(cover.classList[2]){
		console.log("hidden");
		cover.classList.remove("show");
		cover.style.visibility = "hidden;"
		backdrop.style.display = "none";
	}else{
		console.log("show");
		cover.classList.add("show");
		cover.style.visibility = "visible";
		backdrop.style.display = "block";
	}
}
function apPopupSearchEip5(dom, view){
	var keyword = dom.parentElement.children[0].value;
	let apBookmarkStatus = $("#apBookmarkStatus").val();
	console.log(keyword);
	console.log("function view... "+view);
	//dom.nextElementSibling.children[1].style.display = "none"; 不確定用途
	if(view==="apMap"){
		if(keyword===""){
			dijit.byId("apInitFull").set("href", "apPopupFull.do?init=");
		}else{
			dijit.byId("apInitFull").set("href", "apPopupFull.do?apBookmarkStatus="+apBookmarkStatus+"&apView=apMap&kw="+encodeURIComponent(keyword) + (dom.id != "" ? "&init=" : ""));
		}
		
	} else if(view==="apList"){
		if(keyword===""){
			dijit.byId("apPopup").set("href", "apPopupMine.do");
		}else{
			dijit.byId("apPopup").set("href", "apPopupFull.do?apView=apList&kw="+encodeURIComponent(keyword) + (dom.id != "" ? "&init=" : ""));
		}
	}
}
function apBookmarkSaveEip5(apOu, dom, apBookName){
	var exist = dom.hasChildNodes() && dom.children.length>0;
	if(exist){
		removeSweetAlertShow("", {title: "確定移除此系統?"}).then((result) => {
			if (result.isConfirmed) {
				apBookmarkSaveIsCheckEip5(apOu, dom, apBookName, exist);
			}
		})
	}else{
		apBookmarkSaveIsCheckEip5(apOu, dom, apBookName, exist);
	}
}
function apBookmarkSaveIsCheckEip5(apOu, dom, apBookName, exist){
	dojo.xhrPost({
		url : "aptree6CutSet.do",
		content: {apOu: apOu, cut: exist},
		load: function(response, ioArgs){
			if(response == "SUCCESS"){
				if(exist){
					dom.innerHTML = "";
				}else{
					var star = "<span class='ci tri star-icon selected'></span>"
					dom.innerHTML = star;
				}
				if(document.getElementById("imgApSortMgr") == null || document.getElementById("imgApSortMgr").src.indexOf("ap_gear.png") > 0){
					let isBookmark = $("#apInitMine .nav-link.active").text().replace(/\s/g,"")==apBookName.replace(/\s/g,"")
					if(isBookmark){
						dijit.byId("apInitMine").refresh().then(()=>{
							$("#apInitMine .nav-link:not('.active')").click();
						});
					} else{
						dijit.byId("apInitMine").refresh()
					}
					
					dijit.byId("apPopup").refresh();
				}else{
					dijit.byId("apSortZone").refresh();
				}
			}else if(response.indexOf("FULL:") == 0){
				var arr = response.split(":");
				try{
					sweetAlertTipShow("很抱歉。常用系統最多只能設定「"+arr[1]+"」個。");
				}catch{
					alert("很抱歉。常用系統最多只能設定「"+arr[1]+"」個。");
				}
			}else{
				alert("系統發生錯誤，請洽系統管理者。");
			}
		}
	});
}
function apBookmarkRemoveEip5(apOu, index){
	try{
		removeSweetAlertShow("", {title: "確定移除此系統?"}).then((result) => {
			if (result.isConfirmed) {
				dojo.xhrPost({
				url : "aptree6CutSet.do",
				content: {apOu: apOu, cut: true},
				load: function(response, ioArgs){
					if(response == "SUCCESS"){
						var apList = document.getElementById('bookmarkApList');
						var listDom = document.getElementById('bookmarkApList').children[index-1];
						var apMap = document.getElementById('bookmarkApMap');
						var mapDom = document.getElementById('bookmarkApMap').children[index-1];
						
						if(listDom&&mapDom){
							apList.removeChild(listDom);
							apMap.removeChild(mapDom);
						}
						dijit.byId("apInitFull").refresh();
					}else{
						alert("系統發生錯誤，請洽系統管理者。");
					}
				}
			});
			}
		})
	}catch{
		if(confirm("確定移除此系統？")){
			dojo.xhrPost({
				url : "aptree6CutSet.do",
				content: {apOu: apOu, cut: true},
				load: function(response, ioArgs){
					if(response == "SUCCESS"){
						var apList = document.getElementById('bookmarkApList');
						var listDom = document.getElementById('bookmarkApList').children[index-1];
						var apMap = document.getElementById('bookmarkApMap');
						var mapDom = document.getElementById('bookmarkApMap').children[index-1];
						
						if(listDom&&mapDom){
							apList.removeChild(listDom);
							apMap.removeChild(mapDom);
						}
						dijit.byId("apInitFull").refresh();
					}else{
						alert("系統發生錯誤，請洽系統管理者。");
					}
				}
			});
		}
	}
	
	
}
function apPopupSubEip5(dn, view, displayName){
	console.log(view);
	
	if(view==='apMap'){
		let TypeList = document.getElementById("apTypeList");
		let levelDn = dn.substring(dn.indexOf(',')+1,dn.length);
		let temp = false;
		let apBookmarkStatus = $("#apBookmarkStatus").val();
		for(let i=0; i<TypeList.children.length; i++){
			if(temp&&TypeList.children[i]){
				if(TypeList.children[i].id.toLowerCase()!=='aptype_'+dn.toLowerCase()){//如果點選節點已存在，不刪除原節點
					TypeList.removeChild(TypeList.children[i]);
					i--;
				}
			}
			
			if((TypeList.children[i].id.toLowerCase()==='aptype_'+levelDn.toLowerCase())||('aptype_'+dn.toLowerCase()===TypeList.children[0].id.toLowerCase())){
				temp = true;
			}
				
		}
		if(!document.getElementById("apType_"+dn))
			TypeList.innerHTML += "<li id='apType_"+dn+"' dn='"+dn+"' displayName='"+displayName+"' class='breadcrumb-item'></li>";
		dijit.byId("apPopupSub").set("href", "apPopupFull.do?apView=apMap&apDn=" + encodeURIComponent(dn) + "&apBookmarkStatus=" + apBookmarkStatus);
	}
	
	
	
	if(view==='apList'){
		let subDom = document.getElementById("folderSub_"+dn);
		let img = document.getElementById("imgSub_"+dn);
		if(img.style.transform == 'rotate(0deg)'){
			img.style.transform = 'rotate(180deg)';
			subDom.style.display = "none";
		}else{
			img.style.transform = 'rotate(0deg)';
			subDom.style.display = "block";
			dijit.byId("folderSub_"+dn).set("href", "apPopupFull.do?apView=apList&apDn=" + encodeURIComponent(dn));
		}
		
	}
}

function showApBookmark(){
	apBookmarkEditBtn = document.getElementById("apBookmarkEditBtn");
	apBookmarkBtn = document.getElementsByClassName("star-td");
	for(let i=0; i<apBookmarkBtn.length; i++){
		apBookmarkBtn[i].style.display = 'inline-block';
	}
	apBookmarkEditBtn.innerHTML="<span class='tri star-icon selected'></span>";
	apBookmarkEditBtn.setAttribute('href', 'javascript:hideApBookmark()');
	apBookmarkEditBtn.setAttribute('title', '常用應用系統管理關閉');
	$("#apBookmarkTitle").show();
	$("#apMainTitle").hide();
	$("#apBookmarkStatus").val("1");
	
	let apType2Btns = document.getElementsByName("apType2Btn");
	for(let i=0; i<apType2Btns.length; i++){
		apType2Btns[i].style.display = "none";
	}
}
function hideApBookmark(){
	apBookmarkEditBtn = document.getElementById("apBookmarkEditBtn");
	apBookmarkBtn = document.getElementsByClassName("star-td");
	for(let i=0; i<apBookmarkBtn.length; i++){
		apBookmarkBtn[i].style.display = 'none';
	}
	apBookmarkEditBtn.innerHTML="";
	apBookmarkEditBtn.setAttribute('href', 'javascript:showApBookmark()');
	apBookmarkEditBtn.setAttribute('title', '常用應用系統管理開啟');
	$("#apBookmarkTitle").hide();
	$("#apMainTitle").show();
	$("#apBookmarkStatus").val("0");
	
	let apType2Btns = document.getElementsByName("apType2Btn");
	for(let i=0; i<apType2Btns.length; i++){
		apType2Btns[i].style.display = "";
	}
}

function aptreeMapHover(dom, status){
	let apType2Btn = dom.querySelector('div[name=apType2Btn]');
	if(!apType2Btn){
		return false;
	}
	if(status){
		if(apType2Btn.style.opacity=='0'){
			apType2Btn.style.opacity='1';
		}else{
			return
		}
	} else{
		if(apType2Btn.style.opacity=='0'){
			return
		}else{
			apType2Btn.style.opacity='0';
		}
	}
}

//重設常用應用系統
function resetApBookmark(){
	if(confirm("確定重設常用系統？")){
		dojo.xhrPost({
			url : "resetApBookmark.do",
			handleAs: "json",
			load: function(response, ioArgs){
				if(response.success){
					if(dijit.byId("floatingBoxParentContainer"))
						dijit.byId("floatingBoxParentContainer").refresh();
					if(dijit.byId("apPopup"))
						dijit.byId("apPopup").refresh();
				}else{
					alert(response.returnMsg);
				}
			}
		});
	}
}