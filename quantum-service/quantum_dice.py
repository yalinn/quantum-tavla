"""
Quantum Dice using Qiskit
Uses Hadamard gates + measurement to generate truly random dice rolls.
Supports IBM Quantum Cloud and local Aer simulator.
"""

import os
import math
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator


def _bits_to_die(bits: str) -> int:
    """Convert 3 bits (0-7) to a die face (1-6). Re-sample if 0 or 7."""
    val = int(bits, 2)
    if val == 0 or val == 7:
        return None  # need to resample
    return val  # 1-6


def roll_with_simulator() -> tuple[int, int, str]:
    """Roll two dice using Qiskit Aer local simulator."""
    max_attempts = 20
    results = []
    backend_name = "aer_simulator"

    simulator = AerSimulator()

    for _ in range(max_attempts):
        if len(results) == 2:
            break

        # 3 qubits per die, 6 qubits total
        qc = QuantumCircuit(6, 6)
        for i in range(6):
            qc.h(i)
        qc.measure(range(6), range(6))

        job = simulator.run(qc, shots=1)
        result = job.result()
        counts = result.get_counts()
        bits = list(counts.keys())[0]  # e.g. "101010"

        die1_bits = bits[3:6]  # first 3 bits
        die2_bits = bits[0:3]  # last 3 bits

        d1 = _bits_to_die(die1_bits)
        d2 = _bits_to_die(die2_bits)

        if d1 is not None and len(results) < 1:
            results.append(d1)
        if d2 is not None and len(results) < 2:
            results.append(d2)

    # fallback if quantum sampling fails
    if len(results) < 2:
        import random
        while len(results) < 2:
            results.append(random.randint(1, 6))

    return results[0], results[1], backend_name


def roll_with_ibm_cloud(token: str) -> tuple[int, int, str]:
    """Roll two dice using IBM Quantum Cloud."""
    try:
        from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2 as Sampler
        from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager

        # Try new platform name first, fall back to legacy name
        try:
            service = QiskitRuntimeService(channel="ibm_quantum_platform", token=token)
        except Exception:
            service = QiskitRuntimeService(channel="ibm_cloud", token=token)

        # Get least busy backend with >= 6 qubits
        backend = service.least_busy(
            operational=True,
            min_num_qubits=6,
            simulator=False
        )
        backend_name = backend.name

        qc = QuantumCircuit(6, 6)
        for i in range(6):
            qc.h(i)
        qc.measure(range(6), range(6))

        pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
        isa_circuit = pm.run(qc)

        sampler = Sampler(mode=backend)
        job = sampler.run([isa_circuit], shots=10)
        result = job.result()

        pub_result = result[0]
        counts = pub_result.data.c.get_counts()

        # Try multiple shots to find valid dice
        die1, die2 = None, None
        for bits_str, _ in sorted(counts.items(), key=lambda x: -x[1]):
            bits = bits_str.replace(" ", "")
            if len(bits) >= 6:
                d1 = _bits_to_die(bits[3:6])
                d2 = _bits_to_die(bits[0:3])
                if d1 and die1 is None:
                    die1 = d1
                if d2 and die2 is None:
                    die2 = d2
            if die1 and die2:
                break

        if not die1 or not die2:
            import random
            die1 = die1 or random.randint(1, 6)
            die2 = die2 or random.randint(1, 6)

        return die1, die2, backend_name

    except Exception as e:
        print(f"IBM Cloud error, falling back to simulator: {e}")
        return roll_with_simulator()


def roll_dice(mode: str = "simulator") -> dict:
    """
    Main entry point.
    mode: "simulator" | "quantum"
    """
    token = os.getenv("IBM_QUANTUM_TOKEN", "")

    if mode == "quantum" and token:
        die1, die2, backend = roll_with_ibm_cloud(token)
        source = "IBM Quantum Cloud" if backend != "aer_simulator" else "IBM Cloud (sim fallback)"
    else:
        die1, die2, backend = roll_with_simulator()
        source = "Qiskit Aer Simulator"

    return {
        "die1": die1,
        "die2": die2,
        "circuit_info": "6-qubit Hadamard circuit (3 qubits per die)",
        "backend": backend,
        "source": source,
        "mode": mode,
    }
