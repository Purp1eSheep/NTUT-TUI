window.FILETYPES = window.FILETYPES || {
	'file-catalogy-04': ['jpg','jpeg','png','gif','bmp','tiff','tif','ico','webp','svg'],
	'file-catalogy-08': ['doc','docx','dot','dotx','docm','dotm'],
	'file-catalogy-05': ['xls','xlsx','xlt','xltx','xlsm','xltm','xlsb'],
	'file-catalogy-01': ['ppt','pptx','pot','potx','potm','pptm'],
	'file-catalogy-06': ['pdf'],
	'file-catalogy-03': ['mp4','avi','mkv','wmv','mov','flv','webm','3gp','ogv','mpg','mpeg','rmvb','swf'],
	'file-catalogy-07': ['zip','rar','7z','tar','gz','bz2','xz','cab','iso','lzh','lha','tar.gz','tar.bz2']
}
function getFileTypeIconClass(fileName){
    // 取得檔案副檔名
    const fileExtension = fileName.split('.').pop().toLowerCase();
    // 檢查檔案類型
    for(const type in FILETYPES){
        if(FILETYPES[type].includes(fileExtension)){
            return type;
        }
    }
    // 若未找到對應的檔案類型，返回 '一般文件類型'
    return 'file-catalogy-02';
}
function uploadFileSelected(url, quota) {
	var files = document.getElementById("filename").files;
	var totalSize = 0;
	for(var i = 0; i < files.length; i ++){
	    if(files[i]){
	    	totalSize += files[i].size;
	    }
	}
	if(totalSize > quota * 1048576){
		alert("選擇的檔案大小已超過上傳限制");
	}else{
		autoFileUpload(url, quota);
	}
}
function autoFileUpload(url, quota) {
	var files = document.getElementById("filename").files;
	var fileDeny = "";
	for(var i = 0; i < files.length; i ++){
		fileDeny = eipFileUploadFilter(files[i].name);
		if(fileDeny != ""){ //類型不合規定
			break;
		}
	}
	if(fileDeny != ""){ // 檔名不合規定
		alert(fileDeny);
	}else if(files.length == 0){
		alert("請選擇檔案上傳。");
	}else{
		if(typeof imgFileURL !== 'undefined'&&window.location.href.includes("cloudPortal.do")){
			for(var i = 0; i < files.length; i ++){
				imgFileURL.push(URL.createObjectURL(files[i]));
			}
		}
		var fd = new FormData();
		for(var i = 0; i < files.length; i ++){
			fd.append("lastModify", files[i].lastModified);
		    fd.append("filename", files[i]);
		}
	    var xhr = new XMLHttpRequest();
	    xhr.upload.addEventListener("progress", autoUploadProgress, false);
	    xhr.addEventListener("load", autoUploadComplete);
	    xhr.addEventListener("error", autoUploadFailed);
	    xhr.addEventListener("abort", autoUploadCanceled);
	    if(quota == "guest"){
	    	xhr.open("POST", url + ".do?uploadQuota=10&calRule=guest" );
	    }else{
	    	xhr.open("POST", url + ".do?uploadQuota=" + quota);
	    }
	    xhr.send(fd);
	}
}
function autoUploadProgress(evt) {
	document.getElementById("uploadProgressZone").style.display = "";
    if(evt.lengthComputable){
    	var percentComplete = Math.round(evt.loaded * 100 / evt.total);
    	document.getElementById("uploadProgressBar").style.width = percentComplete + "%";
    	document.getElementById("uploadProgressInfo").innerHTML = "上傳中... " + percentComplete + "%";
    }else{
    	document.getElementById("uploadProgressInfo").innerHTML = "無法計算";
    }
}
function autoUploadComplete(evt) { /*當伺服器回應後，這個事件就會被觸發 */
	document.getElementById("uploadProgressZone").style.display = "none";
	document.getElementById("uploadProgressBar").style.width = "0";
	document.getElementById("uploadProgressInfo").innerHTML = "";
    eval(evt.target.responseText.replace(/<script.*?>|<\/script>/ig, ""));
    if($("#divAnnounceFiles")[0]!=undefined&&window.location.href.includes("cloudPortal.do"))
    	announceEditFileBarIconChange("divAnnounceFiles");
    	
    if($("#divForumFiles")[0]!=undefined&&window.location.href.includes("cloudPortal.do"))
    	announceEditFileBarIconChange("divForumFiles");
    	
    if($("#divRepairFiles")[0]!=undefined&&window.location.href.includes("cloudPortal.do"))
    	announceEditFileBarIconChange("divRepairFiles");
	
}
function autoUploadFailed(evt) {
    alert("上傳發生錯誤");
}
function autoUploadCanceled(evt) {
    alert("上傳被用戶取消或瀏覽器中斷連接");
}
function dropFileHandler(evt, url, quota) {
	evt.preventDefault();
	var fd = new FormData();
	var files = evt.dataTransfer.files; //由DataTransfer物件的files屬性取得檔案物件
	var fileDeny = "";
	var totalSize = 0;
	for(var i = 0; i < files.length; i ++){
		fileDeny = eipFileUploadFilter(files[i].name);
		if(fileDeny != ""){ //類型不合規定
			break;
		}
		fd.append("filename", files[i]);
	    if(files[i]){
	    	totalSize += files[i].size;
	    }
	}
	if(fileDeny != ""){ //檔名不合規定
		alert(fileDeny);
	}else if(totalSize > quota * 1048576){
		alert("選擇的檔案大小超過上傳限制");
	}else{
		if(typeof imgFileURL !== 'undefined'&&window.location.href.includes("cloudPortal.do")){
			for(var i = 0; i < files.length; i ++){
				imgFileURL.push(URL.createObjectURL(files[i]));
			}
		}
		
		var xhr = new XMLHttpRequest();
	    xhr.upload.addEventListener("progress", autoUploadProgress, false);
	    xhr.addEventListener("load", autoUploadComplete);
	    xhr.addEventListener("error", autoUploadFailed);
	    xhr.addEventListener("abort", autoUploadCanceled);
	    if(quota == "guest"){
	    	xhr.open("POST", url + ".do?uploadQuota=10&calRule=guest");
	    }else{
	    	xhr.open("POST", url + ".do?uploadQuota=" + quota);
	    }
/*		for(var i in files){
		    if(files[i].type == 'image/jpeg'){
				//將圖片在頁面預覽
				var fr = new FileReader();
				fr.onload = openfile;
				fr.readAsDataURL(files[i]);
	
				//新增上傳檔案，上傳後名稱為 ff 的陣列
				fd.append('ff[]', files[i]);
		    }
		}*/
		xhr.send(fd);//開始上傳
	}
}
function eipFileSelected(quota) {
	var uploadForm = document.getElementById("uploadForm");
	var files = document.getElementById("filename").files;
	var totalSize = 0;
	for(var i = 0; i < files.length; i ++){
	    if(files[i]){
	    	totalSize += files[i].size;
	    }
	}
	if(quota != "∞" && totalSize > quota * 1048576){
		uploadForm.querySelector("#uploadBtn").disabled = true;
		document.getElementById("totalFileSize").innerHTML = "<span style='color:red'>選擇的檔案大小已超過上傳限制</span>";
	}else{
		uploadForm.querySelector("#uploadBtn").disabled = false;
		if (totalSize > 1048576){
			totalSize = (Math.round(totalSize * 100 / 1048576) / 100).toString() + "MB";
		}else{
			totalSize = (Math.round(totalSize * 100 / 1024) / 100).toString() + "KB";
		}
		//document.getElementById("fileName").innerHTML = "Name: " + file.name;
		document.getElementById("totalFileSize").innerHTML = "選擇的檔案大小為 " + totalSize;
		//document.getElementById("fileType").innerHTML = "Type: " + file.type;
	}
}
//檔案上傳過濾
function eipFileUploadFilter(filename, dn){
	filename = filename.toLowerCase();
	if(filename.indexOf("\\")){
		var arrtmp = filename.split("\\");
		filename = arrtmp[arrtmp.length-1];
	}
	var theFilter = document.getElementById("fileUploadFilter").value;
	var arr = theFilter.split(";")
	var key = "";
	var first = "";
	var last = "";
	var rtnMsg = "";
	for(var i = 0; i < arr.length; i ++){
		key = arr[i].toLowerCase();
		first = key.substring(0, 1);
		last = key.substring(key.length-1, key.length);
		//alert(key);
		//alert(first);
		//alert(last);
		if(first=="*" && last!="*"){
			key = key.substring(1, key.length);
			//alert("1..."+key);
			// 不能以key結尾
			//alert(filename.indexOf(key));
			//alert(filename.length-key.length);
			if(filename.indexOf(key) >= 0 && filename.indexOf(key) == (filename.length - key.length)){
				rtnMsg = "「"+filename+"」檔名不合規定。\n不得上傳「"+key+"」結尾之檔案，請重新選擇。";
				break;
			}
		}else if(first!="*" && last=="*"){
			key = key.substring(0, key.length-1);
			//alert("2..."+key);
			if(filename.indexOf(key) == 0){
				rtnMsg = "「"+filename+"」檔名不合規定。\n不得上傳「"+key+"」開頭之檔案，請重新選擇。";
				break;
			}
		}else if(first=="*" && last=="*"){
			key = key.substring(1, key.length-1);
			//alert("3..."+key);
			if(filename.indexOf(key) >= 0){
				rtnMsg = "「"+filename+"」檔名不合規定。\n不得上傳含有「"+key+"」之檔案，請重新選擇。";
				break;
			}
		}else{
			//alert("4..."+key);
			//alert("4..."+filename);
			if(filename==key){
				rtnMsg = "「"+filename+"」檔名不合規定。\n不得上傳檔名為「"+key+"」之檔案，請重新選擇。";
				break;
			}
		}
	}
	return rtnMsg;
}
// ====共用的標準檔案上傳====
function eipFileUpload(url, quota) {
	var files = document.getElementById("filename").files;
	var fileDeny = "";
	for(var i = 0; i < files.length; i ++){
		fileDeny = eipFileUploadFilter(files[i].name);
		if(fileDeny != ""){ //類型不合規定
			break;
		}
	}
	if(fileDeny != ""){ // 檔名不合規定
		alert(fileDeny);
	}else if(files.length == 0){
		alert("請選擇檔案上傳。");
	}else{
		var param = document.getElementById("param") != null ? document.getElementById("param").value : "";
		// expDate => hccgad 下架日期
		var expDate = "";
		var expTime = "";
		if (document.getElementById("formDate") != null && document.getElementById("formTime") != null) {
			expDate = document.getElementById("formDate").value + " " + document.getElementById("formTime").value;
			expTime = "&expTime=" + Date.parse(expDate);
		}
		var svseealso = "";
		if (document.getElementById("svseealso") && document.getElementById("svseealso").value != "") {
			document.getElementById("svseealso").readOnly = true;
			svseealso = encodeURIComponent(document.getElementById("svseealso").value);
		}
		document.getElementById("filename").style.display = "none";
		document.getElementById("totalFileSize").style.display = "none";
		document.getElementById("uploadBtn").disabled = true;

		var fd = new FormData();
		for(var i = 0; i < files.length; i ++){
			fd.append("lastModify", files[i].lastModified);
		    fd.append("filename", files[i]);
		}
	    var xhr = new XMLHttpRequest();
	    xhr.upload.addEventListener("progress", uploadProgress, false);
	    xhr.addEventListener("load", uploadComplete);
	    xhr.addEventListener("error", uploadFailed);
	    xhr.addEventListener("abort", uploadCanceled);
	    if(quota == "guest"){
	    	xhr.open("POST", url + ".do?uploadQuota=10&calRule=guest&param=" + encodeURIComponent(param) + "&svseealso=" + svseealso);
	    }else{
	    	xhr.open("POST", url + ".do?uploadQuota=" + quota + "&param=" + encodeURIComponent(param) + "&svseealso=" + svseealso + "&expDate=" + expDate + expTime);
	    }
	    xhr.send(fd);
	}
}
function uploadProgress(evt) {
    if(evt.lengthComputable){
    	var percentComplete = Math.round(evt.loaded * 100 / evt.total);
    	document.getElementById("uploadProgressBar").style.width = percentComplete + "%";
    	document.getElementById("uploadProgressBar").innerHTML = percentComplete + "%";
    }else{
    	document.getElementById("uploadProgressBar").innerHTML = "無法計算";
    }
}
function uploadComplete(evt) { /*當伺服器回應後，這個事件就會被觸發 */
	document.getElementById("uploadProgressBar").style.width = "100%";
	document.getElementById("uploadProgressBar").innerHTML = "100%";
    eval(evt.target.responseText.replace(/<script.*?>|<\/script>/ig, ""));
}
function uploadFailed(evt) {
    alert("上傳發生錯誤");
}
function uploadCanceled(evt) {
    alert("上傳被用戶取消或瀏覽器中斷連接");
}
// ====共用的標準檔案下載====
function eipFileDownload(realname, filename, filepath) {
	var theForm = document.downloadForm;
	if(!theForm){
		//問卷某些是獨立頁面，沒有下載的form
		theForm = document.createElement('form');
		const hiddenField1 = document.createElement('input');
        hiddenField1.type = 'hidden';
        hiddenField1.name = 'realname';
        hiddenField1.value = realname
        const hiddenField2 = document.createElement('input');
        hiddenField2.type = 'hidden';
        hiddenField2.name = 'downloadName';
        hiddenField2.value = filename;
        const hiddenField3 = document.createElement('input');
        hiddenField3.type = 'hidden';
        hiddenField3.name = 'downloadPath';
        hiddenField3.value = filepath;
        theForm.appendChild(hiddenField1);
        theForm.appendChild(hiddenField2);
        theForm.appendChild(hiddenField3);
        document.body.appendChild(theForm);
	}else{
		theForm.realname.value = realname;
		theForm.downloadName.value = filename;
		theForm.downloadPath.value = filepath;
	}
	
	theForm.action = "fileDownloadTwo/" + filename;
	theForm.submit();
}
function eipFileFetch(eckey, fileName) {
	var theForm = document.downloadForm;
	theForm.action = "fileFetch/" + fileName;
	theForm.target = "_blank";
	 //移除舊的input
    var oldInput = theForm.querySelector("input[name='eckey']");
    if (oldInput) {
        theForm.removeChild(oldInput);
    }
    //建立新的input
	var input1 = document.createElement("INPUT");
	input1.setAttribute("type", "hidden");
	input1.setAttribute("name", "eckey");
	input1.setAttribute("value", eckey);
	theForm.appendChild(input1);
	theForm.submit();
	theForm.removeChild(input1);
}
// ====共用的標準檔案刪除====
function eipImagesDelete(realName, fileName, filePath, divId, sort) {
	var pass = true;
	if(!sort)
		sort = "";
	if (divId == 'divQuestionaryFiles') {
		if (confirm("確定要將「" + fileName + "」刪除？")) {
			dojo.xhrPost({
				url : "questionaryFileDel.do",
				content : {
					dn : document.getElementById("questionaryDn").value,
					filename : fileName,
					realname : realName
				},
				load : function(response, ioArgs) {

				}
			});
		}else{
			pass = false;
		}
	}else if (divId.indexOf("divAttachment") != -1  && document.getElementById("questionaryDn") != null) {
		if (confirm("確定要將「" + fileName + "」刪除？")) {
			dojo.xhrPost({
				url : "questionaryFileDel.do",
				content : {
					dn : document.getElementById("questionaryDn").value,
					userId : document.getElementById("userId").value,
					filename : fileName,
					realname : realName,
					divId : divId
				},
				load : function(response, ioArgs) {

				}
			});
		}else{
			pass = false;
		}
	}
	if(pass){
		var fileImages = document.getElementsByName("fileImages"+sort);
		var realImages = document.getElementsByName("realImages"+sort);
		var theDelImages = document.getElementById("delImages");
		var htmlTemp = "";
		if (divId == "divIconFile") {
			var iconImages = document.getElementsByName("iconImages");
			var iconRealImages = document.getElementsByName("iconRealImages");
			for (var i = 0; i < iconImages.length; i ++) {
				if (realName != iconRealImages[i].value) {
					htmlTemp += "<div style=\"width:100%;text-align:left;float:left;\"><a href=\"javascript:eipFileDownload('" + iconRealImages[i].value.escape() + "','" + iconImages[i].value.escape() + "','" + filePath + "')\">" + iconImages[i].value.escape() + "</a> ";
					htmlTemp += "<a href=\"javascript:eipImagesDelete('" + iconRealImages[i].value.escape() + "','" + iconImages[i].value.escape() + "','" + filePath + "','" + divId + "')\" class=\"eipDropIcon eipIcon\" style=\"float:right;\" title=\"刪除「" + iconImages[i].value.escape() + "」\"></a>";
					htmlTemp += "<img src='fileView.do?realName=" + iconRealImages[i].value.escape() + "&filePath=" + filePath + "' width='100'>";
					htmlTemp += "<input type='hidden' name='iconImages' value='" + iconImages[i].value.escape() + "'>";
					htmlTemp += "<input type='hidden' name='iconRealImages' value='" + iconRealImages[i].value.escape() + "'></div>";
				} else {
					if(theDelImages)
						theDelImages.value += realName + ",";
				}
			}
		} else if((typeof imgFileURL !=="undefined")&&window.location.href.includes("cloudPortal.do")){
			console.log("新版公告、討論區客製",fileImages);
			for (var i = 0; i < fileImages.length; i ++) {
				console.log(realImages[i].value,filePath,sort,fileImages[i].value)
				if (realName != realImages[i].value) {
					htmlTemp += "<div name=\"editFile\" id=\"file_"+realImages[i].value+"\" class=\"bg-white icon-d-file d-flex align-items-center\">";
					htmlTemp += "<div class=\"flex-shrink-0\">";
					htmlTemp += "<span class=\"si file-catalogy-02\"></span>";
					htmlTemp += "</div>";
					htmlTemp += "<div class=\"icon-d-file-t flex-grow-1\" onClick=\"eipFileDownload('"+realImages[i].value+"','"+fileImages[i].value+"','"+filePath+"')\">";
					htmlTemp += "<p class=\"m-0\">"+fileImages[i].value+"</p>";
					htmlTemp += "</div>";
					htmlTemp += "<div class=\"flex-shrink-0\"><button class=\"btn-close btn-close-rounded\" onClick=\"eipImagesDelete('"+realImages[i].value+"','"+fileImages[i].value+"','"+filePath+"','"+divId+"','')\"></button></div>";
					htmlTemp += "<input type='hidden' name='fileImages' value='"+fileImages[i].value+"'>";
					htmlTemp += "<input type='hidden' name='realImages' value='"+realImages[i].value+"'>";
					htmlTemp += "<input type='hidden' name='fileSizes' value='0'>";
					htmlTemp += "</div>";
				} else {
					//圖片路徑移除
					imgFileURL.forEach((val,index)=>{
						if(index>i)
							imgFileURL[index-1] = imgFileURL[index]
					})
					imgFileURL.pop();
					console.log(imgFileURL);
					if(theDelImages)
						theDelImages.value += realName + ",";
				}
			}
		} else {
			for (var i = 0; i < fileImages.length; i ++) {
				if (realName != realImages[i].value) {
					htmlTemp += "<div style=\"width:100%;text-align:left;float:left;\"><a href=\"javascript:eipFileDownload('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "')\">" + fileImages[i].value + "</a> ";
                    if(document.getElementById(realImages[i].value) && document.getElementById(realImages[i].value).value == 1){
                        // 預覽圖片
    					htmlTemp += "<input type='hidden' id='"+realImages[i].value+"' value='1' >";
    					htmlTemp += "<img src='fileView.do?realName="+realImages[i].value+"&filePath="+filePath+"' width='100px' height='50px' alt='' >";
                    }
					htmlTemp += "<a href=\"javascript:eipImagesDelete('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "','" + divId + "','" + sort + "')\" class=\"eipDropIcon eipIcon\" style=\"float:right;\" title=\"刪除「" + fileImages[i].value + "」\"></a>";
					htmlTemp += "<input type='hidden' name='fileImages" + sort + "' value='" + fileImages[i].value + "'>";
					htmlTemp += "<input type='hidden' name='realImages" + sort + "' value='" + realImages[i].value + "'></div>";
				} else {
					if(theDelImages)
						theDelImages.value += realName + ",";
				}
			}
		}
		document.getElementById(divId).innerHTML = htmlTemp;
		if (divId == 'divMeetingFiles') {
			meetingProcessSave();
		}
		if((typeof imgFileURL !=="undefined")&&window.location.href.includes("cloudPortal.do")){
			announceEditFileBarIconChange(divId);
		}
	}
}
function meetingProcessSave(){
	//用途是讓新竹市府override，除非竹市府不再使用否則不需拿掉
}
function eipImagesRemove(divId, dom, key) {
	console.log(dom);
	document.getElementById(divId).removeChild(dom);
	var theDelImages = document.getElementById("delImages");
	if(theDelImages && key != "")
		theDelImages.value += key + ";";
}
function dragenterHandler(evt){
	evt.preventDefault();
}
function dragoverHandler(evt){
	evt.preventDefault();
}
function dragleaveHandler(evt){
	evt.preventDefault();
}
function dropHandler(evt, url, quota, param) { //evt為DragEvent物件
	evt.preventDefault();
	if(url == ""){
		efolderDropHandler(evt, quota, param);
	}else if(url == "photoUpload"){
		profileDropHandler(evt, quota, param);
	}else{
		standardDropHandler(evt, url, quota);
	}
}
function standardDropHandler(evt, url, quota) {
	var fd = new FormData();
	var files = evt.dataTransfer.files; //由DataTransfer物件的files屬性取得檔案物件
	var fileDeny = "";
	var totalSize = 0;
	for(var i = 0; i < files.length; i ++){
		fileDeny = eipFileUploadFilter(files[i].name);
		if(fileDeny != ""){ //類型不合規定
			break;
		}
		fd.append("filename", files[i]);
	    if(files[i]){
	    	totalSize += files[i].size;
	    }
	}
	if(fileDeny != ""){ //檔名不合規定
		alert(fileDeny);
	}else if(totalSize > quota * 1048576){
		alert("選擇的檔案大小超過上傳限制");
	}else{
		document.getElementById("dropUploadProgressBar").className = "progressBar2";
		var xhr = new XMLHttpRequest();
	    xhr.upload.addEventListener("progress", standardDropUploadProgress, false);
	    xhr.addEventListener("load", standardDropUploadComplete);
	    xhr.addEventListener("error", uploadFailed);
	    xhr.addEventListener("abort", uploadCanceled);
	    if(quota == "guest"){
	    	xhr.open("POST", url + ".do?uploadQuota=10&calRule=guest");
	    }else{
	    	xhr.open("POST", url + ".do?uploadQuota=" + quota);
	    }
/*		for(var i in files){
		    if(files[i].type == 'image/jpeg'){
				//將圖片在頁面預覽
				var fr = new FileReader();
				fr.onload = openfile;
				fr.readAsDataURL(files[i]);
	
				//新增上傳檔案，上傳後名稱為 ff 的陣列
				fd.append('ff[]', files[i]);
		    }
		}*/
		xhr.send(fd);//開始上傳
	}
}
function openfile(evt){
	var img = evt.target.result;
	var imgx = document.createElement('img');
	imgx.style.margin = "10px";
	imgx.src = img;
	document.getElementById('imgDIV').appendChild(imgx);
}
function standardDropUploadProgress(evt) {
    if(evt.lengthComputable){
    	var percentComplete = Math.round(evt.loaded * 100 / evt.total);
    	document.getElementById("dropUploadProgressBar").style.width = percentComplete + "%";
    	document.getElementById("dropUploadProgressBar").innerHTML = percentComplete + "%";
    }else{
    	document.getElementById("dropUploadProgressBar").innerHTML = "無法計算";
    }
}
function standardDropUploadComplete(evt) { /*當伺服器回應後，這個事件就會被觸發 */
	document.getElementById("dropUploadProgressBar").style.width = "100%";
	document.getElementById("dropUploadProgressBar").innerHTML = "100%";
	console.log(evt.target.responseText);
    eval(evt.target.responseText.replace(/<script.*?>|<\/script>/ig, ""));
	document.getElementById("dropUploadProgressBar").className = "";
	document.getElementById("dropUploadProgressBar").style.width = 0;
	document.getElementById("dropUploadProgressBar").innerHTML = "";
}
function efolderDropHandler(evt, quota, dn) {
	var fd = new FormData();
	var items = evt.dataTransfer.items; //由DataTransfer物件的files屬性取得檔案物件
	function scanFiles(item) {
		return new Promise(function(resolve){
			if(item.isDirectory){
				var dirReader = item.createReader();
				var entries = new Array();
				var getEntries = function(){
					dirReader.readEntries(function(results){
						//console.log("results.length: " + results.length);
						if(results.length){
							entries = entries.concat(results);
							getEntries();
						}else{
							//console.log("entries length: " + entries.length);
							if(entries.length == 0){ //空資料夾
								fd.append("emptyFolder", item.fullPath + "/");
							}
							Promise.all(entries.map(scanFiles)).then(resolve);
						}
					}, function(error){
						console.log("error: " + error);
					});
				};
				getEntries();
			}else{
				item.file(function(file) {
					fd.append("filePath", item.fullPath);
					fd.append("lastModify", file.lastModified);
					file.filePath = item.fullPath;
					//console.dir(file);
					fd.append("fileName", file);
					resolve();
				});
			}
		});
	}
	var p = Promise.all(Array.from(items, item => scanFiles(item.webkitGetAsEntry())));
	p.then(function(){
		var fileDeny = "";
		var totalSize = 0;
	    for(let prop of fd){
	    	console.log(prop[0], prop[1]);
	    	if(prop[0] == "fileName"){
				fileDeny = eipFileUploadFilter(prop[1].name, dn);
				if(fileDeny != ""){ //類型不合規定
					break;
				}
			    if(prop[1]){
			    	totalSize += prop[1].size;
			    }
	    	}
	    }
		if(fileDeny != ""){ //檔名不合規定
			alert(fileDeny);
		}else if(totalSize > quota * 1048576){
			alert("選擇的檔案大小超過上傳限制");
		}else{
			document.getElementById("dropUploadProgressBar").className = "progressBar";
			var xhr = new XMLHttpRequest();
		    xhr.upload.addEventListener("progress", standardDropUploadProgress, false);
		    xhr.addEventListener("load", standardDropUploadComplete);
		    xhr.addEventListener("error", uploadFailed);
		    xhr.addEventListener("abort", uploadCanceled);
			xhr.open("POST", "efolderFileUpload.do?uploadQuota=" + quota + "&param=" + encodeURIComponent(dn));
			xhr.send(fd);//開始上傳
		}
	});
}
function profileDropHandler(evt, quota, photo) {
	var fd = new FormData();
	var files = evt.dataTransfer.files; //由DataTransfer物件的files屬性取得檔案物件
	var totalSize = 0;
	var lastIndex = files[0].name.lastIndexOf(".");
	var fileType = files[0].name.substring(lastIndex+1).toLowerCase();
    if(files[0]){
    	totalSize += files[0].size;
    }
    fd.append("filename", files[0]);
	if(fileType=='jpg'||fileType=='jpeg'||fileType=='gif'||fileType=='png'||fileType=='bmp'){
		if(totalSize > quota * 1048576){
			alert("選擇的檔案大小超過上傳限制");
		}else{
			var uploadConfirm = true;
			if(photo != ""){
				var profileUploadPhotoMgs = (document.getElementById("profileUploadPhotoMgs") == null) ? "您新上傳的照片將會覆蓋目前的照片，是否繼續？" : document.getElementById("profileUploadPhotoMgs").value;
				if(confirm(profileUploadPhotoMgs)){
					document.getElementById("dropUploadProgressBar").className = "progressBar";
					var xhr = new XMLHttpRequest();
				    xhr.upload.addEventListener("progress", standardDropUploadProgress, false);
				    xhr.addEventListener("load", standardDropUploadComplete);
				    xhr.addEventListener("error", uploadFailed);
				    xhr.addEventListener("abort", uploadCanceled);
					xhr.open("POST", "photoUpload.do?uploadQuota="+quota+"&ldapPhoto="+photo);
					xhr.send(fd);//開始上傳
				}
			}
		}
	}else{
		alert("<b style='color:red'>僅接受JPG、GIF、PNG、BMP檔案格式</b>");
	}
}

//公告新增檔案附檔名判斷換圖
function announceEditFileBarIconChange(fileBarId){
	let announceFileList = $("#"+fileBarId).children();
	console.log(announceFileList);
    for(let i=0; i<announceFileList.length; i++){
		type = announceFileList[i].id.split(".").pop();
		console.log(type);
		switch (type) {
			case 'rar':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-07");
    			break;
			case '7z':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-07");
    			break;
			case 'zip':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-07");
    			break;
			case 'pdf':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-06");
    			break;
			case 'mp4':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-03");
    			break;
			case 'mp3':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-03");
    			break;
			case 'jpeg':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-04");
    			if(imgFileURL[i])
    				announceFileList[i].children[0].children[0].setAttribute("style","background-image: url("+imgFileURL[i]+");");
    			break;
			case 'png':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-04");
    			if(imgFileURL[i])
    				announceFileList[i].children[0].children[0].setAttribute("style","background-image: url("+imgFileURL[i]+");");
    			break;
    		case 'jpg':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-04");
    			if(imgFileURL[i])
    				announceFileList[i].children[0].children[0].setAttribute("style","background-image: url("+imgFileURL[i]+");");
    			break;
			case 'xls':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-05");
    			break;
			case 'xlsx':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-05");
    			break;
			case 'ppt':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-01");
    			break;
    		case 'pptx':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-01");
    			break;
  			case 'doc':
    			announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
    			announceFileList[i].children[0].children[0].classList.add("file-catalogy-08");
    			break;
  			case 'docx':
				announceFileList[i].children[0].children[0].classList.remove("file-catalogy-02");
				announceFileList[i].children[0].children[0].classList.add("file-catalogy-08");
    			break;
  			default:
    		console.log("nothing"); 
		}
	}
}