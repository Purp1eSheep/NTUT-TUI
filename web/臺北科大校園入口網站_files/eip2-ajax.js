function createRequest(){
	var request = null;
	try{
		request = new XMLHttpRequest();
	}catch(trymicrosoft){
		try{
			request = new ActiveXObject("Msxm12.XMLHTTP");
		} catch(othermicrosoft){
			try{
				request = new ActiveXObject("Microsoft.XMLHTTP");
			} catch(failed){
				request = null;
			}
		}
	}
	if(request == null)
		alert("Error creating request object!");
	else
		return request;
}
var request_portal = createRequest();
var request_aptree = createRequest();
var request_profile = createRequest();
var request_orgtree = createRequest();
var request_log = createRequest();
var request_session = createRequest();
var request_message = createRequest();