let gameTests = {

	stack: [],
	backStack: [],


	popStack(scene, size = 4000){
		for(let i=0;i<size; i++){
			let go = scene.add.image(0,0,"sprites","cloud");
			this.stack.push(go);
		}
	},


	arrayShift(size = 4000){
		let count = 0;

		console.log("Stack lengths:");
		console.log(this.stack.length);
		console.log(this.backStack.length);

		while(count < size && this.stack.length){
			let obj = this.stack.shift();
			this.backStack.push(obj);
		}

		console.log("Stack lengths:");
		console.log(this.stack.length);
		console.log(this.backStack.length);
	},


	arrayIterate(size = 4000){

		for(let i=0;i<size; i++){
			let obj = this.stack[i];
			let test = obj.name;
		}
	},




	test(scene, test = "arrayShift", size = 4000){

		console.log("-----TESTING " + test + "------");

		let startTime = performance.now();

		this[test](size);

		let endTime = performance.now();

		console.log("Elapsed time: " + (endTime - startTime));

	}



}