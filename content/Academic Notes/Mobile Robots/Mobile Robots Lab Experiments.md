# Experiment: 1 Exploring TurtleBot3 with ROS 2 Jazzy: From Simulation to SLAM and Autonomous Navigation

## Aim

> To begin with simulation using **ROS 2 Jazzy and Gazebo**.

My objective was to understand the complete workflow of a mobile robotics system TurtleBot3, starting from configuring the development environment and launching a virtual robot to implementing SLAM and testing autonomous navigation.

### STEPS:

1. Setting up ROS 2 and the TurtleBot3 development environment.
2. Simulating the robot in Gazebo and experimenting with teleoperation.
3. Exploring SLAM-based mapping and Navigation2.
4. Exploring Autonomous Navigation with Navigation2

---

## 1. Setting Up the ROS 2 Environment

The first step was preparing the development environment.

I followed the ROBOTIS TurtleBot3 documentation and used Ubuntu 24.04 LTS with ROS 2 Jazzy Jalisco. Since the development PC acts as the remote computer responsible for controlling the robot and running computationally intensive ROS nodes, I configured the environment on the PC rather than on the robot itself.

I started by installing the necessary ROS 2 dependencies.

Some of the major components I explored were:

- **Gazebo Harmonic:** For physics-based robotic simulation.
- **Cartographer:** For simultaneous localization and mapping.
- **Navigation2:** For autonomous navigation.
- **TurtleBot3 packages:** For robot descriptions, messages, simulation, and control.

I then created a dedicated ROS 2 workspace:

```
mkdir -p ~/turtlebot3_ws/src
cd ~/turtlebot3_ws/src
```

Next, I cloned the required TurtleBot3 repositories:

```
git clone -b jazzy https://github.com/ROBOTIS-GIT/DynamixelSDK.git
git clone -b jazzy https://github.com/ROBOTIS-GIT/turtlebot3_msgs.git
git clone -b jazzy https://github.com/ROBOTIS-GIT/turtlebot3.git
```

After installing the Colcon build tools, I compiled the workspace:

```
cd ~/turtlebot3_ws
colcon build --symlink-install
```

I also configured the ROS environment and domain ID so that the required setup would be available in subsequent terminal sessions.

```
echo 'export ROS_DOMAIN_ID=30' >> ~/.bashrc
echo 'source /opt/ros/jazzy/setup.bash' >> ~/.bashrc
echo 'source ~/turtlebot3_ws/install/setup.bash' >> ~/.bashrc
source ~/.bashrc
```

**My observation:** One important thing I understood during this stage was that ROS 2 is not simply a robotics library. It provides an entire communication and execution framework through which different components of a robot can operate as independent nodes.

---

## 2. Exploring TurtleBot3 in Gazebo

Once the basic environment was configured, I moved towards simulation.

I chose Gazebo because it provides a virtual environment in which I could experiment with robot movement and environmental interaction without depending on physical hardware.

I installed the TurtleBot3 simulation package:

```
cd ~/turtlebot3_ws/src
git clone -b jazzy https://github.com/ROBOTIS-GIT/turtlebot3_simulations.git
cd ~/turtlebot3_ws
colcon build --symlink-install
```

The documentation provides three simulation environments:

- Empty World
- TurtleBot3 World
- TurtleBot3 House

Each environment provides a different setting for experimenting with the robot.

### Exploring different environments

I explored the different simulation configurations available for TurtleBot3.

#### Empty World

This environment provides a relatively simple starting point for understanding robot movement and basic simulation behaviour.

#### TurtleBot3 World

This environment provides obstacles and a more structured environment, making it useful for exploring mapping and navigation.

#### TurtleBot3 House

This environment represents an indoor setting and provides a more realistic context for exploring mobile robot navigation.

The environments can be launched using the following commands:

```
# TurtleBot3 Burger
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_gazebo turtlebot3_world.launch.py
```

For the house environment, the model can be changed to `waffle_pi`:

```
export TURTLEBOT3_MODEL=waffle_pi
ros2 launch turtlebot3_gazebo turtlebot3_house.launch.py
```

### Experimenting with keyboard teleoperation

After launching the simulation, I explored controlling the robot through keyboard teleoperation.

```
ros2 run turtlebot3_teleop teleop_keyboard
```

The keyboard interface provides simple movement controls:

- `W`: Increase linear velocity.
- `X`: Decrease linear velocity.
- `A`: Adjust angular velocity in one direction.
- `D`: Adjust angular velocity in the opposite direction.
- `S` or Space: Stop the robot.
    

**My observation:** Teleoperation helped me understand the relationship between velocity commands and robot movement. Instead of directly controlling individual motors, I could issue movement commands through ROS 2, allowing the robot's control system to translate them into motion.

---

## 3. Experimenting with SLAM: Giving the Robot a Map

SLAM allows a robot to estimate its position while simultaneously constructing a map of its environment.

I explored the SLAM workflow using the TurtleBot3 Gazebo simulation.

### Launching the simulation

I first launched TurtleBot3 World:

```
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_gazebo turtlebot3_world.launch.py
```

I selected this environment because ROBOTIS recommends TurtleBot3 World or TurtleBot3 House for creating maps using SLAM.

### Running the SLAM node

In another terminal, I launched the Cartographer SLAM node:

```
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_cartographer cartographer.launch.py use_sim_time:=True
```

The important parameter here is `use_sim_time:=True`.

Since the robot operates inside a simulation, its ROS nodes need to use the simulation clock rather than relying on the computer's system clock.

### Moving the robot and building the map

I then started keyboard teleoperation:

```
ros2 run turtlebot3_teleop teleop_keyboard
```

The idea was to move the robot around the simulated environment so that its sensor data could be used for mapping.

As the robot moves, its LiDAR sensor collects information about the surrounding environment. The SLAM system uses this information to estimate the robot's location and construct a corresponding map.

**My observation:** This stage helped me understand why SLAM and localization are closely connected.

### Saving the generated map

Once the mapping process was completed, I explored how to save the generated map.

I used the Nav2 map server utility:

```
ros2 run nav2_map_server map_saver_cli -f ~/map
```

This generates map files, including:

- `map.pgm` – The occupancy grid image.
- `map.yaml` – Metadata describing the map.

The saved map becomes an important input for the next stage: autonomous navigation.

---

## 4. Exploring Autonomous Navigation with Navigation2

After understanding how the robot can construct a map, I involved in making the robot navigate using that map.

This is where **Navigation2 (Nav2)** comes into the picture.
### Launching the simulation world

I first terminated the previous simulation and launched the same TurtleBot3 World environment:

```
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_gazebo turtlebot3_world.launch.py
```

Using the same environment is important because the saved map needs to correspond to the environment in which navigation is being tested.

### Launching Navigation2

I then launched the Navigation2 stack:

```
export TURTLEBOT3_MODEL=burger
ros2 launch turtlebot3_navigation2 navigation2.launch.py \
use_sim_time:=True map:=$HOME/map.yaml
```

Here, the saved map is passed as an argument to the navigation launch file.

This provides the navigation system with an existing representation of the environment.

### Initial Pose Estimation

One particularly important step was understanding initial pose estimation.

Before the robot can navigate accurately, the navigation system needs an estimate of the robot's current position and orientation on the map.

For this, I explored the `2D Pose Estimate` tool in RViz2.

The process involves:

1. Selecting the `2D Pose Estimate` option.
2. Clicking on the approximate location of the robot on the map.
3. Dragging the arrow to indicate the robot's orientation.
4. Comparing the LiDAR sensor data with the displayed map.
5. Adjusting the estimate until the sensor information aligns appropriately with the map.

This process initializes the AMCL localization system.

> An important detail here is that keyboard teleoperation should be stopped before autonomous navigation begins. Otherwise, multiple nodes could publish velocity commands simultaneously Causing error.

### Setting an Autonomous Navigation Goal

Once the robot's initial position was estimated, I explored setting a destination through RViz2.

Using the `Navigation2 Goal` tool, I could select a point on the map and specify the desired orientation.

The goal contains three important parameters:

- **X:** Target position along the X-axis.
- **Y:** Target position along the Y-axis.
- **Theta (θ):** Desired final orientation.

Once the goal is submitted, Navigation2 processes the destination and handles the navigation process.

This is where the system transitions from manually controlled movement to goal-directed autonomous movement.

**My observation:** The most interesting aspect of this stage was understanding that autonomous navigation requires more than just knowing the map.

The robot also needs to know where it currently is, where it needs to go, and how to move between those two positions.

This made the relationship between mapping, localization, and path planning much clearer to me.

---
## 6. Conclusion

Building an autonomous robot is not just about making it move. It is about giving it the ability to perceive its surroundings, understand its position, make decisions, and execute those decisions reliably.

This TurtleBot3 exploration was a useful starting point for understanding exactly how these capabilities come together in a ROS 2-based robotic system.

---

## References

1. [ROBOTIS – TurtleBot3 PC Setup](https://docs.robotis.com/docs/systems/turtlebot3/quick_start_guide/pc_setup/)
2. [ROBOTIS – Gazebo Simulation](https://docs.robotis.com/docs/systems/turtlebot3/simulation/gazebo_simulation)
3. [ROBOTIS – SLAM Simulation](https://docs.robotis.com/docs/systems/turtlebot3/simulation/slam_simulation)
4. [ROBOTIS – Navigation Simulation](https://docs.robotis.com/docs/systems/turtlebot3/simulation/navigation_simulation)