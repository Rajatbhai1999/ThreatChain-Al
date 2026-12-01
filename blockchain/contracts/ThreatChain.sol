// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ThreatChain {

    struct SecurityRecord {
        string scanId;
        string targetUrl;
        string reportHash;
        uint256 timestamp;
        address recordedBy;
    }

    SecurityRecord[] private records;

    event SecurityAssessmentRecorded(
        uint256 indexed recordId,
        string scanId,
        string targetUrl,
        string reportHash,
        uint256 timestamp,
        address recordedBy
    );

    function recordAssessment(
        string memory _scanId,
        string memory _targetUrl,
        string memory _reportHash
    ) public returns (uint256) {

        uint256 recordId = records.length;

        records.push(
            SecurityRecord({
                scanId: _scanId,
                targetUrl: _targetUrl,
                reportHash: _reportHash,
                timestamp: block.timestamp,
                recordedBy: msg.sender
            })
        );

        emit SecurityAssessmentRecorded(
            recordId,
            _scanId,
            _targetUrl,
            _reportHash,
            block.timestamp,
            msg.sender
        );

        return recordId;
    }

    function getRecord(uint256 _recordId)
        public
        view
        returns (
            string memory scanId,
            string memory targetUrl,
            string memory reportHash,
            uint256 timestamp,
            address recordedBy
        )
    {
        require(_recordId < records.length, "Record does not exist");

        SecurityRecord memory record = records[_recordId];

        return (
            record.scanId,
            record.targetUrl,
            record.reportHash,
            record.timestamp,
            record.recordedBy
        );
    }

    function getRecordCount() public view returns (uint256) {
        return records.length;
    }
}