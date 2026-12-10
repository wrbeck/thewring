const VIEWMODE_COCKPIT = 1;
const VIEWMODE_EXTERNAL = 2;

ZEPControls = {

	shipControls(scene){
		
		scene.addShipControls = function(){
			this.testKeyDown = false;

			this.horizontalSensitivity = .0002;
			this.deadZone = 10;
			this.pointerV = new Phaser.Math.Vector2();
			this.startV = new Phaser.Math.Vector2(game.config.width * .5, game.config.height * .5);
			this.motionV = new Phaser.Math.Vector2();
			this.motionV.copy(this.startV);


			let pointerSteering = true;
			let startingLerp = .5;
			let thrust = 0;
			let braking = false;
			let firing = false;
			let rudder = 0;
			let realRudder = 0;
			let yoke = 0;

			this.playerKeys = [
				//87 = W
				{keyCode: 87, isdown: false, down: ()=>{ thrust = 1;}, up: () => {thrust = 0;}},
				//83 =s
				{keyCode: 83, isdown: false, down: ()=>{ braking = true;}, up: () => {braking = false;}},
				//86 = V
				{keyCode: 86, isdown: false, down: ()=>{}, up: ()=>{ this.toggleViewMode();}},
				//18 = M
				{keyCode: 77, isdown: false, down: ()=>{}, up: ()=>{ this.togglePtrSteering();}},
			]

			this.viewMode = VIEWMODE_COCKPIT;
			this.camOffset = 0;
			this.distCamToShip = 3;
			this.distCamToShipSq = 9;
			this.extDistCamToShip = 10;

			this.toggleViewMode = function(){
				if(this.viewMode == VIEWMODE_COCKPIT){
					this.viewMode = VIEWMODE_EXTERNAL;
					this.camOffset = 30;
					this.distCamToShip = this.extDistCamToShip;
					this.distCamToShipSq = this.distCamToShip * this.distCamToShip;
					this.Cam.setFollowDist(this.distCamToShip);
					this.playerShip.setOnScreen();

				} else {
					this.viewMode = VIEWMODE_COCKPIT;
					this.camOffset = 0;
					this.distCamToShip = 3;
					this.distCamToShipSq = 9;
					this.playerShip.setOffScreen();
					this.Cam.setFollowDist(this.distCamToShip);
				}
			}



			this.togglePtrSteering = function(){
				if(!pointerSteering){
					pointerSteering = true;
				} else {
					pointerSteering = false;
				}

				this.setSteeringMethod();
			}

			this.setSteeringMethod = function(){
				if(pointerSteering){
					startingLerp = .001;
					this.motionV.copy(this.startV);
					this.cursor.setFrame("cursor (steer)");
				} else {
					this.cursor.setFrame("cursor (aim)");
					this.playerShip.setRudder(0);
					this.playerShip.setZeroYoke();
				}
			}


			this.setSteeringMethod();
			
			this.input.on("pointerdown", (e)=> {
console.log(e);
				let x = e.x;// - game.config.halfWidth;
				let y = e.y;// - game.config.halfHeight;
				this.pointerV.setTo(x, y);
				this.motionV.setTo(x, y);
			});

			this.input.on("pointermove", (e) => {
				this.pointerV.setTo(e.x, e.y);
			});

			this.input.on("pointerup", (ptr) => {
			});

			// this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY, deltaZ) => {
			// 	this.playerShip.increaseThrottle(deltaY * -.001);
			// });


			this.input.keyboard.on("keydown", (e) => {
console.log(e.keyCode)
				for(let i=0; i<this.playerKeys.length; i++){
					if(e.keyCode == this.playerKeys[i].keyCode && this.playerKeys[i].isdown == false){
						this.playerKeys[i].isdown = true;
						this.playerKeys[i].down();
					}
				}


				// else if(e.key == this.playerKeys.camToggle.key){
				// 	this.Cam.toggleFreeCam();
				// }

				// if(this.Cam.freeCam){
				// 	if(e.key == this.playerKeys.camLeft.key){
				// 		this.Cam.freeCamObj.turn(-1);
				// 	}
				// 	else if(e.key == this.playerKeys.camRight.key){
				// 		this.Cam.freeCamObj.turn(1);
				// 	}
				// 	else if(e.key == this.playerKeys.camUp.key){
				// 		this.Cam.freeCamObj.setVertThrust(1);
				// 	}
				// 	else if(e.key == this.playerKeys.camDown.key){
				// 		this.Cam.freeCamObj.setVertThrust(-1);
				// 	}
				// 	else if(e.key == this.playerKeys.camThrust.key){
				// 		this.Cam.freeCamObj.setThrust(1);
				// 	}
				// 	else if(e.key == this.playerKeys.camThrustRev.key){
				// 		this.Cam.freeCamObj.setThrust(-1);
				// 	}
				// }

			});

			this.input.keyboard.on("keyup", (e)=>{

				for(let i=0; i<this.playerKeys.length; i++){
					if(e.keyCode == this.playerKeys[i].keyCode){
						this.playerKeys[i].isdown = false;
						this.playerKeys[i].up();
					}
				}

			});

			
			this.updateControls = (t, dtfac, cycle) => {

				if(thrust > 0){
					this.playerShip.increaseThrottle(.2 * dtfac);
				} else if(thrust < 0){
					this.playerShip.decreaseThrottle(.2 * dtfac);
				} else {
					this.playerShip.setThrottleNeutral();
				}

				if(braking){
					this.playerShip.setThrottleNeutral();
					this.playerShip.brake();
				} else {
					this.playerShip.unbrake();
				}

				if(pointerSteering){
					let distX = this.motionV.x - this.startV.x;
					let distXMag = Math.abs(distX * ZEP.zoomInv);
					let xAmt = (distXMag - this.deadZone) * this.horizontalSensitivity;
					xAmt = Phaser.Math.Clamp(xAmt, 0 , 1);
					let distY = this.motionV.y - this.startV.y;

					this.playerShip.setRudder(Math.sign(distX) * xAmt);

					if(0){
						let yokeAmt = Math.abs(distY);
						yokeAmt = Phaser.Math.Clamp(yokeAmt - this.deadZone, 0, 500);
						if(distY < 0) this.playerShip.climb(yokeAmt * this.horizontalSensitivity);
						else this.playerShip.descend(yokeAmt * this.horizontalSensitivity);
					}
					this.motionV.lerp(this.pointerV, startingLerp * dtfac);

					//gradually move to a faster responsiveness
					if(startingLerp < .03){
						startingLerp += .00015;
					}

				//keyboard rudder
				}
				
				else {
					let fac = .02;
					let rate = Math.abs(realRudder);
					if(rate < .1) fac = .00125;
					else if(rate < .25) fac = .003;
					else if(rate < .5) fac= .01;
					if(rudder == 0) fac *= 10;
					realRudder += (rudder - realRudder) * fac * dtfac;
					//else realRudder += (0 - realRudder) * .05 * 2 *dtfac;
					realRudder = Phaser.Math.Clamp(realRudder, -1, 1);
					this.playerShip.setRudder(realRudder);
				}
				this.playerShip.setYoke(yoke);
				


				if(firing){
					firing = false;
					let target = this.world.checkScreenAABB(this.cursor, {w: 2, h: 2});
					if(false === target){
console.log("FLASE TARGET")
					} else {
						console.log(target);
					}

					this.playerShip.fire();//this.pointerV, this.horizontalSensitivity);
				}
			}

		//	this.updateFunctions.push("updateControls");
		}

		scene.addShipControls();
	}

}
