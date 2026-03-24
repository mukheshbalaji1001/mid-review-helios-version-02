import json
import math

def map_telemetry_to_rl(data):
    """
    Transforms raw telemetry JSON into the HELIOS RL-Engine state space.
    
    Input Format: { "node_id": "H-01", "gen_mwh": 5.2, "load_mwh": 3.1, "curr_soc": 0.45, "eff_eta": 0.94 }
    """
    node_id = data.get("node_id")
    p_gen = data.get("gen_mwh", 0.0)
    p_load = data.get("load_mwh", 0.0)
    soc_t = data.get("curr_soc", 0.0)
    eta = data.get("eff_eta", 1.0)
    
    # 1. Net Load Calculation: Pnet = Pgen - Pload
    p_net = p_gen - p_load
    
    # 2. Battery Physics (Square-Root Efficiency Split)
    # Assuming delta_t = 1 hour for simplicity in this mapping
    delta_t = 1.0
    p_in = max(0, p_net)  # Charging if surplus
    p_out = max(0, -p_net) # Discharging if deficit
    
    soc_next = soc_t + (p_in * delta_t * eta) - (p_out * delta_t / eta)
    # Clip SoC to physical limits [0, 1]
    soc_next = max(0.0, min(1.0, soc_next))
    
    # 3. Market Mapping: P* as midpoint between Grid Buy (0.20) and Grid Sell (0.10)
    grid_buy = 0.20
    grid_sell = 0.10
    p_star = (grid_buy + grid_sell) / 2.0 # 0.15
    
    # 4. Reward Scaling
    # Constants for reward function
    lambda_co2 = 0.5
    lambda_soc = 0.8
    
    # Quantities for reward calculation
    q_p2p = p_in if p_net > 0 else 0 # Simplified: P2P potential is the surplus
    q_grid = p_out if p_net < 0 else 0 # Simplified: Grid draw is the deficit
    
    reward = (q_p2p * p_star) - (lambda_co2 * q_grid) - (lambda_soc * (soc_t - 0.5)**2)
    
    state_space = {
        "node_id": node_id,
        "p_net": p_net,
        "soc_next": soc_next,
        "clearing_price": p_star,
        "reward": reward,
        "telemetry": {
            "gen": p_gen,
            "load": p_load,
            "soc": soc_t
        }
    }
    
    return state_space

# Example usage for testing
if __name__ == "__main__":
    sample_data = { "node_id": "H-01", "gen_mwh": 5.2, "load_mwh": 3.1, "curr_soc": 0.45, "eff_eta": 0.94 }
    result = map_telemetry_to_rl(sample_data)
    print(json.dumps(result, indent=2))
