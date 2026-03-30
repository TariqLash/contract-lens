import type { SavedEntry } from "@/components/Sidebar";

const vulnerableVaultCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract VulnerableVault {
    mapping(address => uint256) public balances;
    address public owner;
    bool public locked;

    constructor() {
        owner = msg.sender;
    }

    // No reentrancy guard
    function withdraw(uint256 amount) public {
        require(balances[msg.sender] >= amount, "Insufficient balance");

        // State update AFTER external call = reentrancy vulnerability
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
        balances[msg.sender] -= amount;
    }

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    // No access control
    function setOwner(address newOwner) public {
        owner = newOwner;
    }

    // Uses tx.origin instead of msg.sender
    function transferOwnership(address newOwner) public {
        require(tx.origin == owner, "Not owner");
        owner = newOwner;
    }

    // Unchecked return value
    function sendEther(address payable to, uint256 amount) public {
        to.send(amount);
    }

    // Gas inefficient: reading storage in loop
    function batchTransfer(address[] memory recipients, uint256[] memory amounts) public {
        for (uint256 i = 0; i < recipients.length; i++) {
            require(balances[msg.sender] >= amounts[i], "Insufficient");
            balances[msg.sender] -= amounts[i];
            balances[recipients[i]] += amounts[i];
        }
    }

    // Self-destruct (deprecated in newer Solidity)
    function destroy() public {
        require(msg.sender == owner, "Not owner");
        selfdestruct(payable(owner));
    }

    // Missing zero-address check
    function setNewOwner(address _newOwner) public {
        require(msg.sender == owner, "Not owner");
        owner = _newOwner;
    }

    // Locked bool declared but never used in any modifier
    modifier onlyWhenUnlocked() {
        require(!locked, "Contract is locked");
        _;
    }

    receive() external payable {}
}`;

const secureVaultCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SecureVault is ReentrancyGuard, Ownable {
    mapping(address => uint256) private _balances;

    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);

    constructor() Ownable(msg.sender) {}

    function deposit() external payable {
        require(msg.value > 0, "Must deposit non-zero amount");
        _balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external nonReentrant {
        require(amount > 0, "Must withdraw non-zero amount");
        require(_balances[msg.sender] >= amount, "Insufficient balance");

        // State update BEFORE external call (checks-effects-interactions)
        _balances[msg.sender] -= amount;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");

        emit Withdrawn(msg.sender, amount);
    }

    function balanceOf(address user) external view returns (uint256) {
        return _balances[user];
    }

    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    receive() external payable {
        _balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }
}`;

export const demoEntries: SavedEntry[] = [
  {
    id: "demo-vulnerable-vault",
    name: "VulnerableVault (Demo)",
    code: vulnerableVaultCode,
    isDemo: true,
    result: {
      summary:
        "This contract contains multiple critical vulnerabilities including classic reentrancy in withdraw(), missing access control on setOwner(), and dangerous use of tx.origin. The contract is highly exploitable and poses significant financial risks.",
      overallRisk: "critical",
      stats: { critical: 3, high: 3, medium: 2, low: 2, informational: 2 },
      findings: [
        {
          title: "Classic Reentrancy Vulnerability in withdraw()",
          severity: "critical",
          category: "Reentrancy",
          description:
            "The withdraw() function updates state after making an external call, allowing attackers to recursively call withdraw() before balances are updated. An attacker can drain the entire contract balance by repeatedly withdrawing the same amount.",
          location: "withdraw() L13-L20",
          recommendation:
            "Move balances[msg.sender] -= amount before the external call, or implement a reentrancy guard using OpenZeppelin's ReentrancyGuard modifier.",
        },
        {
          title: "Missing Access Control on setOwner()",
          severity: "critical",
          category: "Access Control",
          description:
            "The setOwner() function has no access control, allowing anyone to become the contract owner. This grants unauthorized users admin privileges including the ability to destroy the contract.",
          location: "setOwner() L27-L29",
          recommendation:
            "Add require(msg.sender == owner, \"Not owner\") or use a proper access control modifier to restrict ownership changes.",
        },
        {
          title: "tx.origin Authentication Bypass",
          severity: "critical",
          category: "Access Control",
          description:
            "transferOwnership() uses tx.origin instead of msg.sender for authentication. This allows phishing attacks where an attacker tricks the owner into calling a malicious contract that then calls transferOwnership().",
          location: "transferOwnership() L32-L35",
          recommendation:
            "Replace tx.origin with msg.sender for proper authentication: require(msg.sender == owner, \"Not owner\").",
        },
        {
          title: "Unchecked Return Value from send()",
          severity: "high",
          category: "Unchecked Return",
          description:
            "The sendEther() function uses send() without checking its return value. If the transfer fails, the function silently continues, potentially leading to inconsistent state or lost funds.",
          location: "sendEther() L38-L40",
          recommendation:
            "Check the return value: require(to.send(amount), \"Transfer failed\") or use call() with proper error handling.",
        },
        {
          title: "Missing Access Control on sendEther()",
          severity: "high",
          category: "Access Control",
          description:
            "The sendEther() function has no access control, allowing anyone to drain contract funds to arbitrary addresses without any balance checks or permissions.",
          location: "sendEther() L38-L40",
          recommendation:
            "Add proper access control (owner-only or balance-based) and validate that the contract has sufficient funds before sending.",
        },
        {
          title: "Use of Deprecated selfdestruct",
          severity: "high",
          category: "Other",
          description:
            "The destroy() function uses selfdestruct, which is deprecated and scheduled for removal in future Ethereum upgrades. This creates forward compatibility issues and unpredictable behavior.",
          location: "destroy() L48-L51",
          recommendation:
            "Remove selfdestruct functionality or implement a proper contract pausing/withdrawal mechanism instead.",
        },
        {
          title: "Missing Zero Address Validation",
          severity: "medium",
          category: "Logic",
          description:
            "setNewOwner() and other ownership functions don't validate that the new owner address is not the zero address, potentially leading to permanent loss of contract control.",
          location: "setNewOwner() L54-L57",
          recommendation:
            "Add require(_newOwner != address(0), \"New owner cannot be zero address\") validation.",
        },
        {
          title: "Gas Inefficient Loop in batchTransfer()",
          severity: "medium",
          category: "Gas",
          description:
            "The batchTransfer() function reads balances[msg.sender] from storage in every loop iteration, wasting gas and potentially hitting gas limits for large arrays.",
          location: "batchTransfer() L43-L47",
          recommendation:
            "Cache balances[msg.sender] in a local variable before the loop and validate total amount against cached balance.",
        },
        {
          title: "Unused locked State Variable",
          severity: "low",
          category: "Best Practice",
          description:
            "The locked boolean state variable is declared but never used effectively. The onlyWhenUnlocked modifier exists but is not applied to any functions.",
          location: "locked variable L8, onlyWhenUnlocked modifier L59-L62",
          recommendation:
            "Either remove unused code or implement proper locking mechanism by applying the modifier to critical functions.",
        },
        {
          title: "Missing Array Length Validation",
          severity: "low",
          category: "Logic",
          description:
            "batchTransfer() doesn't validate that recipients and amounts arrays have the same length, potentially causing out-of-bounds errors or unexpected behavior.",
          location: "batchTransfer() L43",
          recommendation:
            "Add require(recipients.length == amounts.length, \"Array length mismatch\") at the beginning of the function.",
        },
        {
          title: "No Events Emitted",
          severity: "informational",
          category: "Best Practice",
          description:
            "The contract doesn't emit events for important state changes like deposits, withdrawals, and ownership transfers, making it difficult to track contract activity off-chain.",
          location: "Throughout contract",
          recommendation:
            "Add event declarations and emit events for all significant state changes to improve transparency and enable proper monitoring.",
        },
        {
          title: "Inconsistent Access Control Patterns",
          severity: "informational",
          category: "Best Practice",
          description:
            "The contract uses inconsistent patterns for access control - some functions check ownership while others don't, and there's no consistent modifier usage.",
          location: "Throughout contract",
          recommendation:
            "Implement consistent access control using modifiers like onlyOwner and apply them consistently across all admin functions.",
        },
      ],
    },
  },
  {
    id: "demo-secure-vault",
    name: "SecureVault (Demo)",
    code: secureVaultCode,
    isDemo: true,
    result: {
      summary:
        "The contract implements a secure vault with proper reentrancy protection and follows the checks-effects-interactions pattern. However, it has a potential arithmetic overflow vulnerability and lacks emergency withdrawal functionality.",
      overallRisk: "medium",
      stats: { critical: 0, high: 0, medium: 1, low: 1, informational: 1 },
      findings: [
        {
          title: "Potential Integer Overflow in Balance Tracking",
          severity: "medium",
          category: "Arithmetic",
          description:
            "The deposit() and receive() functions use unchecked addition (_balances[msg.sender] += msg.value) which could theoretically overflow if a user's balance approaches the maximum uint256 value. While practically unlikely with Ether amounts, this violates defensive programming principles and could lead to balance corruption in edge cases.",
          location: "deposit() L17, receive() L37",
          recommendation:
            "Use SafeMath operations or add overflow checks, or rely on Solidity 0.8+ built-in overflow protection by removing unchecked blocks if any are added later.",
        },
        {
          title: "Missing Emergency Withdrawal Function",
          severity: "low",
          category: "Best Practice",
          description:
            "The contract lacks an emergency withdrawal function for the owner to handle stuck funds or contract upgrades. If users' withdrawal calls fail repeatedly, there's no backup mechanism to return their funds.",
          location: "Contract-wide",
          recommendation:
            "Add an onlyOwner emergency withdrawal function with appropriate safeguards and time delays to handle edge cases where normal withdrawals fail.",
        },
        {
          title: "No Input Validation for Zero Address",
          severity: "informational",
          category: "Best Practice",
          description:
            "The balanceOf function doesn't validate against zero address input, which while not a security risk, could return misleading information and doesn't follow best practices for public view functions.",
          location: "balanceOf() L30",
          recommendation:
            "Add a require statement to validate that the user address is not the zero address for better input validation.",
        },
      ],
    },
  },
];
