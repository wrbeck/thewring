

ZEPControls = {

	shipControls(scene){
		
		scene.addShipControls = function(){

			this.playerKeys = {
				forward: {key: "w", "label": "Forward / Thrust"},
				reverse: {key: "s", "label": "Reverse"}, 
				sheetIn: {key: "["},
				sheetOut: {key: "]"},
				port: {key: "a"}, 
				starboard: {key: "d"}, 
				climb: {key: "r"}, 
				descend: {key: "f"}, 
				fire: {key: " "},
				selectAnchor: {key: "1"},
				airEngine: {key: "o"},
				seaEngine: {key: "p"},
				dropHoistSail: {key: "H"},
				togglePtrSteering:  {key:"M"},
				camLeft: {key: "ArrowLeft"},
				camRight: {key: "ArrowRight"},
				camUp: {key: "ArrowUp"},
				camDown: {key: "ArrowDown"},
				camThrust: {key: "Home"},
				camThrustRev: {key: "End"},
				camToggle: {key: "c"},
				testKey: {key: "t"}
			}

			this.testKeyDown = false;

			this.horizontalSensitivity = .001;
			this.deadZone = 10;
			this.pointerV = new Phaser.Math.Vector2();
			this.startV = new Phaser.Math.Vector2(game.config.width * .5, game.config.height * .5);
			this.motionV = new Phaser.Math.Vector2();
			this.motionV.copy(this.startV);

			let pointerSteering = false;
			let startingLerp = .5;
			let thrust = 0;
			let firing = false;
			let rudder = 0;
			let realRudder = 0;
			let yoke = 0;


			
			this.input.on("pointerdown", (e)=> {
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

				if(e.key == this.playerKeys.testKey.key){
					this.testKeyDown = true;
				}


				if(this.playerShip.sailUp){
					if(e.key == this.playerKeys.sheetOut.key){
						this.playerShip.sail.decreaseTrim();
					}
					else if(e.key == this.playerKeys.sheetIn.key){
						this.playerShip.sail.increaseTrim();
					}

				} else {
					if(e.key == this.playerKeys.forward.key){
						thrust = 1;
					} 
					else if(e.key == this.playerKeys.reverse.key){
						thrust = -1;
					}				
				}

				//climb/descend
				if(e.key == this.playerKeys.climb.key){
					yoke = 1;
				}
				else if(e.key == this.playerKeys.descend.key){
					yoke = -1;
				}

				//steer
				else if(e.key == this.playerKeys.port.key){
					keySteering = true;
					rudder = -1;
				}
				else if(e.key == this.playerKeys.starboard.key){
					keySteering = true;
					rudder = 1;
				}

				else if(e.key == this.playerKeys.fire.key){
					firing = true;
				}

				else if(e.key == this.playerKeys.camToggle.key){
					this.Cam.toggleFreeCam();
				}

				if(this.Cam.freeCam){
					if(e.key == this.playerKeys.camLeft.key){
						this.Cam.freeCamObj.turn(-1);
					}
					else if(e.key == this.playerKeys.camRight.key){
						this.Cam.freeCamObj.turn(1);
					}
					else if(e.key == this.playerKeys.camUp.key){
						this.Cam.freeCamObj.setVertThrust(1);
					}
					else if(e.key == this.playerKeys.camDown.key){
						this.Cam.freeCamObj.setVertThrust(-1);
					}
					else if(e.key == this.playerKeys.camThrust.key){
						this.Cam.freeCamObj.setThrust(1);
					}
					else if(e.key == this.playerKeys.camThrustRev.key){
						this.Cam.freeCamObj.setThrust(-1);
					}
				}

			});

			this.input.keyboard.on("keyup", (e)=>{
				if(e.key == this.playerKeys.testKey.key){
					this.testKeyDown = false;
				}

				if(this.playerShip.hasSail){
					if(e.key == this.playerKeys.dropHoistSail.key){
						//press when sail not fully down, drops it
						if(this.playerShip.sail.fullSailLevel == 1){
							this.playerShip.dropSail();	
//						} else if(this.mode != SCENE_MODE_SHIP_HOIST) {
//							this.setMode(SCENE_MODE_SHIP_HOIST);
//							this.ui.showHoist();
						} else {
							this.playerShip.sail.hoistOneNotch();
//							this.setMode(SCENE_MODE_SHIP_CONTROL);
//							this.ui.hideHoist();
						}
					}
				} 
				
				if(e.key == this.playerKeys.forward.key){
					thrust = 0;
				}
				if(e.key == this.playerKeys.reverse.key){
					thrust = 0;
				}

				if(e.key == this.playerKeys.climb.key){
					yoke = 0;
				}
				else if(e.key == this.playerKeys.descend.key){
					yoke = 0;
				}

				else if(e.key == this.playerKeys.port.key){
					rudder = 0;
				}
				else if(e.key == this.playerKeys.starboard.key){
					rudder = 0;
				}

				else if(e.key == this.playerKeys.fire.key){
					firing = false;
				}

				else if(e.key == this.playerKeys.airEngine.key){
					this.playerShip.toggleAirEngine();
				}

				else if(e.key == this.playerKeys.seaEngine.key){
					this.playerShip.toggleSeaEngine();
				}

				else if(e.key == this.playerKeys.togglePtrSteering.key){
					if(!pointerSteering){
						startingLerp = .001;
						this.motionV.copy(this.startV);
						pointerSteering = true;
						this.cursor.setFrame("cursor (steer)");
					} else {
						pointerSteering = false;
						this.cursor.setFrame("cursor (aim)");
						this.playerShip.setRudder(0);
						this.playerShip.setZeroYoke();
					}
				}

				if(this.Cam.freeCam){
					if(e.key == this.playerKeys.camLeft.key){
						this.Cam.freeCamObj.turn(0);
					}
					else if(e.key == this.playerKeys.camRight.key){
						this.Cam.freeCamObj.turn(0);
					}
					else if(e.key == this.playerKeys.camUp.key){
						this.Cam.freeCamObj.setVertThrust(0);
					}
					else if(e.key == this.playerKeys.camDown.key){
						this.Cam.freeCamObj.setVertThrust(0);
					}
					else if(e.key == this.playerKeys.camThrust.key){
						this.Cam.freeCamObj.setThrust(0);
					}
					else if(e.key == this.playerKeys.camThrustRev.key){
						this.Cam.freeCamObj.setThrust(0);
					}

				}
			});

			
			this.updateControls = (t, dtms, cycle) => {

				if(this.mode == SCENE_MODE_SHIP_HOIST){


					return;
				}

				if(thrust > 0){
					this.playerShip.increaseThrottle(.2 * dtms);
				} else if(thrust < 0){
					this.playerShip.decreaseThrottle(.2 * dtms);
				} else {
					this.playerShip.setThrottleNeutral();
				}

				if(pointerSteering){
					let distX = this.motionV.x - this.startV.x;
					let distXMag = Math.abs(distX);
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
					this.motionV.lerp(this.pointerV, startingLerp * dtms);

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
					realRudder += (rudder - realRudder) * fac * dtms;
					//else realRudder += (0 - realRudder) * .05 * 2 *dtms;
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

			this.updateFunctions.push("updateControls");
		}

		scene.addShipControls();
	}

}
